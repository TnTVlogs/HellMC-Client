const AdmZip = require('adm-zip')
const child_process = require('child_process')
const crypto = require('crypto')
const fs = require('fs-extra')
const { quarantineForeignMods } = require('./modsguard')
const { LoggerUtil } = require('hellmc-core')
const { getMojangOS, isLibraryCompatible, mcVersionAtLeast } = require('hellmc-core/common')
const { Type } = require('hellmc-distribution-types')
const os = require('os')
const path = require('path')

const ConfigManager = require('./configmanager')
const ModGroups = require('./modgroups')

const logger = LoggerUtil.getLogger('ProcessBuilder')

/**
 * Only forge and fabric are top level mod loaders.
 * 
 * Forge 1.13+ launch logic is similar to fabrics, for now using usingFabricLoader flag to
 * change minor details when needed.
 * 
 * Rewrite of this module may be needed in the future.
 */
class ProcessBuilder {

    /**
     * @param {{jvmArgs: (launch: {minecraftVersion: string, gameDir: string}) => string[]}|null} runtime HellMC Runtime
     *   (`runtimemanager.js`): si hi és, aporta el seu `-javaagent`.
     */
    constructor(distroVersion, vanillaManifest, modManifest, authUser, launcherVersion, server = null, runtime = null) {
        this.gameDir = path.join(ConfigManager.getInstanceDirectory(), distroVersion.rawVersion.id)
        this.commonDir = ConfigManager.getCommonDirectory()
        this.version = distroVersion
        // Fase 1: the raw `Server` (01 §3.2) the player launched through, if any (D4: null when
        // playing without a server) — only source of `address`/`autoconnect` since fase 0.
        this.server = server
        this.vanillaManifest = vanillaManifest
        this.modManifest = modManifest
        this.authUser = authUser
        this.launcherVersion = launcherVersion
        this.runtime = runtime
        this.forgeModListFile = path.join(this.gameDir, 'forgeMods.list') // 1.13+
        this.fmlDir = path.join(this.gameDir, 'forgeModList.json')
        this.llDir = path.join(this.gameDir, 'liteloaderModList.json')
        this.libPath = path.join(this.commonDir, 'libraries')

        this.modsDir = path.join(this.gameDir, 'mods')
        this.managedModsFile = path.join(this.gameDir, '.launcher-managed-mods.json')

        this.usingLiteLoader = false
        this.usingFabricLoader = false
        this.usingModsFolder = false
        this.llPath = null
    }

    /**
     * Convienence method to run the functions typically used to build a process.
     */
    build() {
        fs.ensureDirSync(this.gameDir)
        const tempNativePath = path.join(os.tmpdir(), ConfigManager.getTempNativeFolder(), crypto.randomBytes(16).toString('hex'))
        this.setupLiteLoader()
        logger.info('Using liteloader:', this.usingLiteLoader)
        this.usingFabricLoader = this.version.modules.some(mdl => mdl.rawModule.type === Type.Fabric)
        logger.info('Using fabric loader:', this.usingFabricLoader)
        // Forge 1.20.3+ and NeoForge dropped --fml.modLists: they only discover mods in <gameDir>/mods.
        this.usingModsFolder = !this.usingFabricLoader && mcVersionAtLeast('1.20.3', this.version.rawVersion.minecraftVersion)
        logger.info('Using mods folder:', this.usingModsFolder)
        const modCfg = ConfigManager.getModConfiguration(this.version.rawVersion.id).mods
        this.enforceModDependencies(modCfg, this.version.modules)
        const modObj = this.resolveModConfiguration(modCfg, this.version.modules)

        // Mod list below 1.13
        // Fabric only supports 1.14+
        if (!mcVersionAtLeast('1.13', this.version.rawVersion.minecraftVersion)) {
            this.constructJSONModList('forge', modObj.fMods, true)
            if (this.usingLiteLoader) {
                this.constructJSONModList('liteloader', modObj.lMods, true)
            }
        }

        const uberModArr = modObj.fMods.concat(modObj.lMods)
        let args = this.constructJVMArguments(uberModArr, tempNativePath)

        if (mcVersionAtLeast('1.13', this.version.rawVersion.minecraftVersion)) {
            //args = args.concat(this.constructModArguments(modObj.fMods))
            if (this.usingModsFolder) {
                this.syncModsFolder(modObj.fMods)
            } else {
                args = args.concat(this.constructModList(modObj.fMods))
            }
        }

        this.quarantineForeignMods()

        // S5: mai el token d'accés ni l'UUID als registres.
        logger.info('Launch Arguments:', args.map((arg, i) => (args[i - 1] === '--accessToken' || args[i - 1] === '--uuid' ? '[REDACTED]' : arg)))

        // B9: la sortida del procés (errors de JVM abans que Minecraft escrigui `latest.log`) va a un fitxer, no a un *pipe*:
        // amb `detached` un pipe es trenca quan el launcher es tanca, i així es pot mostrar la cua si el joc peta.
        fs.ensureDirSync(path.join(this.gameDir, 'logs'))
        const gameOutputPath = path.join(this.gameDir, 'logs', 'hellmc-launcher.log')
        const gameOutputFd = fs.openSync(gameOutputPath, 'w')
        let child
        try {
            child = child_process.spawn(ConfigManager.getJavaExecutable(this.version.rawVersion.id), args, {
                cwd: this.gameDir,
                detached: ConfigManager.getLaunchDetached(),
                stdio: ['ignore', gameOutputFd, gameOutputFd]
            })
        } finally {
            fs.closeSync(gameOutputFd)
        }
        child.gameOutputPath = gameOutputPath

        if (ConfigManager.getLaunchDetached()) {
            child.unref()
        }

        child.on('close', (code) => {
            logger.info('Exited with code', code)
            fs.remove(tempNativePath, (err) => {
                if (err) {
                    logger.warn('Error while deleting temp dir', err)
                } else {
                    logger.info('Temp dir deleted successfully.')
                }
            })
        })

        return child
    }

    /**
     * Get the platform specific classpath separator. On windows, this is a semicolon.
     * On Unix, this is a colon.
     * 
     * @returns {string} The classpath separator for the current operating system.
     */
    static getClasspathSeparator() {
        return process.platform === 'win32' ? ';' : ':'
    }

    /**
     * Determine if an optional mod is enabled from its configuration value. If the
     * configuration value is null, the required object will be used to
     * determine if it is enabled.
     * 
     * A mod is enabled if:
     *   * The configuration is not null and one of the following:
     *     * The configuration is a boolean and true.
     *     * The configuration is an object and its 'value' property is true.
     *   * The configuration is null and one of the following:
     *     * The required object is null.
     *     * The required object's 'def' property is null or true.
     * 
     * @param {Object | boolean} modCfg The mod configuration object.
     * @param {Object} required Optional. The required object from the mod's distro declaration.
     * @returns {boolean} True if the mod is enabled, false otherwise.
     */
    static isModEnabled(modCfg, required = null) {
        return modCfg != null ? ((typeof modCfg === 'boolean' && modCfg) || (typeof modCfg === 'object' && (typeof modCfg.value !== 'undefined' ? modCfg.value : true))) : required != null ? required.def : true
    }

    /**
     * Function which performs a preliminary scan of the top level
     * mods. If liteloader is present here, we setup the special liteloader
     * launch options. Note that liteloader is only allowed as a top level
     * mod. It must not be declared as a submodule.
     */
    setupLiteLoader() {
        for (let ll of this.version.modules) {
            if (ll.rawModule.type === Type.LiteLoader) {
                if (!ll.getRequired().value) {
                    const modCfg = ConfigManager.getModConfiguration(this.version.rawVersion.id).mods
                    if (ProcessBuilder.isModEnabled(modCfg[ll.getVersionlessMavenIdentifier()], ll.getRequired())) {
                        if (fs.existsSync(ll.getPath())) {
                            this.usingLiteLoader = true
                            this.llPath = ll.getPath()
                        }
                    }
                } else {
                    if (fs.existsSync(ll.getPath())) {
                        this.usingLiteLoader = true
                        this.llPath = ll.getPath()
                    }
                }
            }
        }
    }

    /**
     * Force-enables the dependencies of every enabled optional mod (see modgroups.js). Mutates modCfg
     * in memory only; the launcher UI persists the same normalization when the mods tab is opened.
     *
     * @param {Object} modCfg The mod configuration object.
     * @param {Array.<Object>} mdls An array of modules to parse.
     */
    enforceModDependencies(modCfg, mdls) {
        const isMod = t => t === Type.ForgeMod || t === Type.LiteMod || t === Type.LiteLoader || t === Type.FabricMod
        const entries = mdls.filter(m => isMod(m.rawModule.type)).map(m => ({
            mdl: m,
            id: m.rawModule.id,
            key: m.getVersionlessMavenIdentifier(),
            required: !!m.getRequired().value,
            dependencies: m.rawModule.dependencies || []
        }))
        const graph = ModGroups.build(entries)
        const state = new Map()
        for (const e of entries) {
            if (!e.required) state.set(e.id, !!ProcessBuilder.isModEnabled(modCfg[e.key], e.mdl.getRequired()))
        }
        const byId = new Map(entries.map(e => [e.id, e]))
        for (const id of graph.normalize(state)) {
            const e = byId.get(id)
            const cur = modCfg[e.key]
            modCfg[e.key] = cur != null && typeof cur === 'object' ? { ...cur, value: true } : true
            logger.warn(`Dependency ${e.key} force-enabled: an enabled mod requires it.`)
        }
    }

    /**
     * Resolve an array of all enabled mods. These mods will be constructed into
     * a mod list format and enabled at launch.
     * 
     * @param {Object} modCfg The mod configuration object.
     * @param {Array.<Object>} mdls An array of modules to parse.
     * @returns {{fMods: Array.<Object>, lMods: Array.<Object>}} An object which contains
     * a list of enabled forge mods and litemods.
     */
    resolveModConfiguration(modCfg, mdls) {
        let fMods = []
        let lMods = []

        for (let mdl of mdls) {
            const type = mdl.rawModule.type
            if (type === Type.ForgeMod || type === Type.LiteMod || type === Type.LiteLoader || type === Type.FabricMod) {
                const o = !mdl.getRequired().value
                const e = ProcessBuilder.isModEnabled(modCfg[mdl.getVersionlessMavenIdentifier()], mdl.getRequired())
                if (!o || (o && e)) {
                    if (mdl.subModules.length > 0) {
                        // La config d'un mod amb submòduls pot ser un booleà (desat per la UI nova): sense `mods` niats.
                        const cfg = modCfg[mdl.getVersionlessMavenIdentifier()]
                        const v = this.resolveModConfiguration(cfg != null && typeof cfg === 'object' && cfg.mods != null ? cfg.mods : {}, mdl.subModules)
                        fMods = fMods.concat(v.fMods)
                        lMods = lMods.concat(v.lMods)
                        if (type === Type.LiteLoader) {
                            continue
                        }
                    }
                    if (type === Type.ForgeMod || type === Type.FabricMod) {
                        fMods.push(mdl)
                    } else {
                        lMods.push(mdl)
                    }
                }
            }
        }

        return {
            fMods,
            lMods
        }
    }

    _lteMinorVersion(version) {
        return Number(this.modManifest.id.split('-')[0].split('.')[1]) <= Number(version)
    }

    /**
     * Test to see if this version of forge requires the absolute: prefix
     * on the modListFile repository field.
     */
    _requiresAbsolute() {
        try {
            if (this._lteMinorVersion(9)) {
                return false
            }
            const ver = this.modManifest.id.split('-')[2]
            const pts = ver.split('.')
            const min = [14, 23, 3, 2655]
            for (let i = 0; i < pts.length; i++) {
                const parsed = Number.parseInt(pts[i], 10)
                if (parsed < min[i]) {
                    return false
                } else if (parsed > min[i]) {
                    return true
                }
            }
        } catch (_err) {
            // We know old forge versions follow this format.
            // Error must be caused by newer version.
        }

        // Equal or errored
        return true
    }

    /**
     * Construct a mod list json object.
     * 
     * @param {'forge' | 'liteloader'} type The mod list type to construct.
     * @param {Array.<Object>} mods An array of mods to add to the mod list.
     * @param {boolean} save Optional. Whether or not we should save the mod list file.
     */
    constructJSONModList(type, mods, save = false) {
        const modList = {
            repositoryRoot: ((type === 'forge' && this._requiresAbsolute()) ? 'absolute:' : '') + path.join(this.commonDir, 'modstore')
        }

        const ids = []
        if (type === 'forge') {
            for (let mod of mods) {
                ids.push(mod.getExtensionlessMavenIdentifier())
            }
        } else {
            for (let mod of mods) {
                ids.push(mod.getMavenIdentifier())
            }
        }
        modList.modRef = ids

        if (save) {
            const json = JSON.stringify(modList, null, 4)
            fs.writeFileSync(type === 'forge' ? this.fmlDir : this.llDir, json, 'UTF-8')
        }

        return modList
    }

    // /**
    //  * Construct the mod argument list for forge 1.13
    //  * 
    //  * @param {Array.<Object>} mods An array of mods to add to the mod list.
    //  */
    // constructModArguments(mods){
    //     const argStr = mods.map(mod => {
    //         return mod.getExtensionlessMavenIdentifier()
    //     }).join(',')

    //     if(argStr){
    //         return [
    //             '--fml.mavenRoots',
    //             path.join('..', '..', 'common', 'modstore'),
    //             '--fml.mods',
    //             argStr
    //         ]
    //     } else {
    //         return []
    //     }

    // }

    /**
     * Construct the mod argument list for forge 1.13 and Fabric
     * 
     * @param {Array.<Object>} mods An array of mods to add to the mod list.
     */
    constructModList(mods) {
        const writeBuffer = mods.map(mod => {
            return this.usingFabricLoader ? mod.getPath() : mod.getExtensionlessMavenIdentifier()
        }).join('\n')

        if (writeBuffer) {
            fs.writeFileSync(this.forgeModListFile, writeBuffer, 'UTF-8')
            return this.usingFabricLoader ? [
                '--fabric.addMods',
                `@${this.forgeModListFile}`
            ] : [
                '--fml.mavenRoots',
                path.join('..', '..', 'common', 'modstore'),
                '--fml.modLists',
                this.forgeModListFile
            ]
        } else {
            return []
        }

    }

    /**
     * Make the enabled mods available in <gameDir>/mods (Forge 1.20.3+ / NeoForge, which cannot
     * be given a mod list). Mods placed by the launcher on a previous launch are removed first, so
     * disabled or removed mods disappear; files the player added by hand are left alone.
     * Mods are hard-linked from the common mod store when possible, otherwise copied.
     *
     * @param {Array.<Object>} mods An array of enabled mods which will be launched with this process.
     */
    syncModsFolder(mods) {
        fs.ensureDirSync(this.modsDir)

        let previous = []
        try {
            previous = fs.readJsonSync(this.managedModsFile)
        } catch {
            // First launch, or unreadable state: nothing to clean.
        }
        for (const name of Array.isArray(previous) ? previous : []) {
            // S6: el fitxer d'estat és local però no de fiar: només noms de fitxer, mai camins.
            fs.removeSync(path.join(this.modsDir, path.basename(String(name))))
        }

        const placed = []
        for (const mod of mods) {
            const source = mod.getPath()
            const name = path.basename(source)
            const dest = path.join(this.modsDir, name)
            fs.removeSync(dest)
            try {
                fs.linkSync(source, dest)
            } catch (_err) {
                fs.copySync(source, dest)
            }
            placed.push(name)
        }

        fs.writeJsonSync(this.managedModsFile, placed)
        logger.info(`Placed ${placed.length} mods in ${this.modsDir}.`)
    }

    /**
     * Mods afegits a mà: el joc carrega tot el que hi ha a `mods/` (i `coremods/`), així que el que no és de la distribució
     * es mou a `mods-quarantine/` abans d'arrencar. Permesos: els fitxers de la distribució que cauen en aquestes carpetes
     * i els que el launcher hi acaba de posar (`syncModsFolder`).
     */
    quarantineForeignMods() {
        try {
            const allowed = []
            const collect = (modules) => {
                for (const mod of modules) {
                    allowed.push(mod.getPath())
                    if (mod.hasSubModules()) collect(mod.subModules)
                }
            }
            collect(this.version.modules)
            // Els que `syncModsFolder` acaba d'enllaçar des de la carpeta comuna de mods.
            try {
                for (const name of fs.readJsonSync(this.managedModsFile)) allowed.push(path.join(this.modsDir, path.basename(String(name))))
            } catch { /* cap mod gestionat en aquest mode */ }
            const moved = quarantineForeignMods({
                dirs: [this.modsDir, path.join(this.gameDir, 'coremods')],
                quarantineRoot: path.join(this.gameDir, 'mods-quarantine'),
                allowed
            })
            if (moved.length > 0) logger.warn(`Moved ${moved.length} foreign mod file(s) to mods-quarantine:`, moved.map((p) => path.basename(p)))
        } catch (err) {
            logger.error('Could not check the mods folder for foreign mods.', err)
        }
    }

    // `host`, `host:port` or `[ipv6]:port` -> [host, port] (port undefined if not given).
    static _splitAddress(address) {
        if (address.startsWith('[')) {
            const end = address.indexOf(']')
            const rest = address.slice(end + 1)
            return [address.slice(1, end), rest.startsWith(':') ? rest.slice(1) : undefined]
        }
        const parts = address.split(':')
        return [parts[0], parts[1]]
    }

    // Fase 1: `address`/`autoconnect` live on the `Server` (01 §3.2), never on `Version`
    // (01-terminologia-i-dades.md §3.3) — so there is nothing to connect to without one.
    _processAutoConnectArg(args) {
        if (!ConfigManager.getAutoConnect() || this.server == null || !this.server.autoconnect || !this.server.address) {
            return
        }
        const [host, port] = ProcessBuilder._splitAddress(this.server.address)
        if (mcVersionAtLeast('1.20', this.version.rawVersion.minecraftVersion)) {
            args.push('--quickPlayMultiplayer')
            args.push(port ? `${host}:${port}` : host)
        } else {
            args.push('--server')
            args.push(host)
            if (port) {
                args.push('--port')
                args.push(port)
            }
        }
    }

    /**
     * Construct the argument array that will be passed to the JVM process.
     * 
     * @param {Array.<Object>} mods An array of enabled mods which will be launched with this process.
     * @param {string} tempNativePath The path to store the native libraries.
     * @returns {Array.<string>} An array containing the full JVM arguments for this process.
     */
    constructJVMArguments(mods, tempNativePath) {
        if (mcVersionAtLeast('1.13', this.version.rawVersion.minecraftVersion)) {
            return this._constructJVMArguments113(mods, tempNativePath)
        } else {
            return this._constructJVMArguments112(mods, tempNativePath)
        }
    }

    /**
     * Construct the argument array that will be passed to the JVM process.
     * This function is for 1.12 and below.
     * 
     * @param {Array.<Object>} mods An array of enabled mods which will be launched with this process.
     * @param {string} tempNativePath The path to store the native libraries.
     * @returns {Array.<string>} An array containing the full JVM arguments for this process.
     */
    _constructJVMArguments112(mods, tempNativePath) {

        let args = []

        // Classpath Argument
        args.push('-cp')
        args.push(this.classpathArg(mods, tempNativePath).join(ProcessBuilder.getClasspathSeparator()))

        // Java Arguments
        if (process.platform === 'darwin') {
            args.push('-Xdock:name=HellMCClient')
            args.push('-Xdock:icon=' + path.join(__dirname, '..', 'images', 'minecraft.icns'))
        }
        args = args.concat(this._runtimeArgs())
        args.push('-Xmx' + ConfigManager.getMaxRAM(this.version.rawVersion.id))
        args.push('-Xms' + ConfigManager.getMinRAM(this.version.rawVersion.id))
        args = args.concat(ConfigManager.getJVMOptions(this.version.rawVersion.id))
        args.push('-Djava.library.path=' + tempNativePath)

        // Main Java Class
        args.push(this.modManifest.mainClass)

        // Forge Arguments
        args = args.concat(this._resolveForgeArgs())

        return args
    }

    /**
     * Arguments del HellMC Runtime (`-javaagent` + `-Dhellmc.*`); buit si el client no el porta o està desactivat.
     * Només el client v2 el crea (distribution-v2.json); el runtime a més es valida a si mateix en arrencar.
     *
     * @returns {Array.<string>}
     */
    _runtimeArgs() {
        if (this.runtime == null) {
            return []
        }
        return this.runtime.jvmArgs({ minecraftVersion: this.version.rawVersion.minecraftVersion, gameDir: this.gameDir })
    }

    /**
     * Construct the argument array that will be passed to the JVM process.
     * This function is for 1.13+
     * 
     * Note: Required Libs https://github.com/MinecraftForge/MinecraftForge/blob/af98088d04186452cb364280340124dfd4766a5c/src/fmllauncher/java/net/minecraftforge/fml/loading/LibraryFinder.java#L82
     * 
     * @param {Array.<Object>} mods An array of enabled mods which will be launched with this process.
     * @param {string} tempNativePath The path to store the native libraries.
     * @returns {Array.<string>} An array containing the full JVM arguments for this process.
     */
    _constructJVMArguments113(mods, tempNativePath) {

        const argDiscovery = /\${*(.*)}/

        // JVM Arguments First
        let args = this.vanillaManifest.arguments.jvm

        // Debug securejarhandler
        // args.push('-Dbsl.debug=true')

        if (this.modManifest.arguments.jvm != null) {
            for (const argStr of this.modManifest.arguments.jvm) {
                args.push(argStr
                    .replaceAll('${library_directory}', this.libPath)
                    .replaceAll('${classpath_separator}', ProcessBuilder.getClasspathSeparator())
                    .replaceAll('${version_name}', this.modManifest.id)
                )
            }
        }

        //args.push('-Dlog4j.configurationFile=D:\\WesterosCraft\\game\\common\\assets\\log_configs\\client-1.12.xml')

        // Java Arguments
        if (process.platform === 'darwin') {
            args.push('-Xdock:name=HellMCClient')
            args.push('-Xdock:icon=' + path.join(__dirname, '..', 'images', 'minecraft.icns'))
        }
        // HellMC Runtime (cosmètics, emotes, menú del joc): només client v2+; veure `runtimemanager.js`.
        args = args.concat(this._runtimeArgs())
        args.push('-Xmx' + ConfigManager.getMaxRAM(this.version.rawVersion.id))
        args.push('-Xms' + ConfigManager.getMinRAM(this.version.rawVersion.id))
        args = args.concat(ConfigManager.getJVMOptions(this.version.rawVersion.id))

        // Main Java Class
        args.push(this.modManifest.mainClass)

        // Vanilla Arguments
        args = args.concat(this.vanillaManifest.arguments.game)

        for (let i = 0; i < args.length; i++) {
            if (typeof args[i] === 'object' && args[i].rules != null) {

                let checksum = 0
                for (let rule of args[i].rules) {
                    if (rule.os != null) {
                        if (rule.os.name === getMojangOS()
                            && (rule.os.version == null || new RegExp(rule.os.version).test(os.release()))) {
                            if (rule.action === 'allow') {
                                checksum++
                            }
                        } else {
                            if (rule.action === 'disallow') {
                                checksum++
                            }
                        }
                    } else if (rule.features != null) {
                        // We don't have many 'features' in the index at the moment.
                        // This should be fine for a while.
                        if (rule.features.has_custom_resolution != null && rule.features.has_custom_resolution === true) {
                            if (ConfigManager.getFullscreen()) {
                                args[i].value = [
                                    '--fullscreen',
                                    'true'
                                ]
                            }
                            checksum++
                        }
                    }
                }

                // TODO splice not push
                if (checksum === args[i].rules.length) {
                    if (typeof args[i].value === 'string') {
                        args[i] = args[i].value
                    } else if (typeof args[i].value === 'object') {
                        //args = args.concat(args[i].value)
                        args.splice(i, 1, ...args[i].value)
                    }

                    // Decrement i to reprocess the resolved value
                    i--
                } else {
                    args[i] = null
                }

            } else if (typeof args[i] === 'string') {
                if (argDiscovery.test(args[i])) {
                    const identifier = args[i].match(argDiscovery)[1]
                    let val = null
                    switch (identifier) {
                        case 'auth_player_name':
                            val = this.authUser.displayName.trim()
                            break
                        case 'version_name':
                            //val = vanillaManifest.id
                            val = this.version.rawVersion.id
                            break
                        case 'game_directory':
                            val = this.gameDir
                            break
                        case 'assets_root':
                            val = path.join(this.commonDir, 'assets')
                            break
                        case 'assets_index_name':
                            val = this.vanillaManifest.assets
                            break
                        case 'auth_uuid':
                            val = this.authUser.uuid.trim()
                            break
                        case 'auth_access_token':
                            val = this.authUser.accessToken
                            break
                        case 'user_type':
                            val = this.authUser.type === 'microsoft' ? 'msa' : 'mojang'
                            break
                        case 'version_type':
                            val = this.vanillaManifest.type
                            break
                        case 'resolution_width':
                            val = ConfigManager.getGameWidth()
                            break
                        case 'resolution_height':
                            val = ConfigManager.getGameHeight()
                            break
                        case 'natives_directory':
                            val = args[i].replace(argDiscovery, tempNativePath)
                            break
                        case 'launcher_name':
                            val = args[i].replace(argDiscovery, 'HellMC-Client')
                            break
                        case 'launcher_version':
                            val = args[i].replace(argDiscovery, this.launcherVersion)
                            break
                        case 'classpath':
                            val = this.classpathArg(mods, tempNativePath).join(ProcessBuilder.getClasspathSeparator())
                            break
                    }
                    if (val != null) {
                        args[i] = val
                    }
                }
            }
        }

        // Autoconnect
        this._processAutoConnectArg(args)


        // Forge Specific Arguments
        args = args.concat(this.modManifest.arguments.game)

        // Filter null values
        args = args.filter(arg => {
            return arg != null
        })

        return args
    }

    /**
     * Resolve the arguments required by forge.
     * 
     * @returns {Array.<string>} An array containing the arguments required by forge.
     */
    _resolveForgeArgs() {
        const mcArgs = this.modManifest.minecraftArguments.split(' ')
        const argDiscovery = /\${*(.*)}/

        // Replace the declared variables with their proper values.
        for (let i = 0; i < mcArgs.length; ++i) {
            if (argDiscovery.test(mcArgs[i])) {
                const identifier = mcArgs[i].match(argDiscovery)[1]
                let val = null
                switch (identifier) {
                    case 'auth_player_name':
                        val = this.authUser.displayName.trim()
                        break
                    case 'version_name':
                        //val = vanillaManifest.id
                        val = this.version.rawVersion.id
                        break
                    case 'game_directory':
                        val = this.gameDir
                        break
                    case 'assets_root':
                        val = path.join(this.commonDir, 'assets')
                        break
                    case 'assets_index_name':
                        val = this.vanillaManifest.assets
                        break
                    case 'auth_uuid':
                        val = this.authUser.uuid.trim()
                        break
                    case 'auth_access_token':
                        val = this.authUser.accessToken
                        break
                    case 'user_type':
                        val = this.authUser.type === 'microsoft' ? 'msa' : 'mojang'
                        break
                    case 'user_properties': // 1.8.9 and below.
                        val = '{}'
                        break
                    case 'version_type':
                        val = this.vanillaManifest.type
                        break
                }
                if (val != null) {
                    mcArgs[i] = val
                }
            }
        }

        // Autoconnect to the selected server.
        this._processAutoConnectArg(mcArgs)

        // Prepare game resolution
        if (ConfigManager.getFullscreen()) {
            mcArgs.push('--fullscreen')
            mcArgs.push(true)
        } else {
            mcArgs.push('--width')
            mcArgs.push(ConfigManager.getGameWidth())
            mcArgs.push('--height')
            mcArgs.push(ConfigManager.getGameHeight())
        }

        // Mod List File Argument
        mcArgs.push('--modListFile')
        if (this._lteMinorVersion(9)) {
            mcArgs.push(path.basename(this.fmlDir))
        } else {
            mcArgs.push('absolute:' + this.fmlDir)
        }


        // LiteLoader
        if (this.usingLiteLoader) {
            mcArgs.push('--modRepo')
            mcArgs.push(this.llDir)

            // Set first arg to liteloader tweak class
            mcArgs.unshift('com.mumfrey.liteloader.launch.LiteLoaderTweaker')
            mcArgs.unshift('--tweakClass')
        }

        return mcArgs
    }

    /**
     * Ensure that the classpath entries all point to jar files.
     * 
     * @param {Array.<String>} list Array of classpath entries.
     */
    _processClassPathList(list) {

        const ext = '.jar'
        const extLen = ext.length
        for (let i = 0; i < list.length; i++) {
            const extIndex = list[i].indexOf(ext)
            if (extIndex > -1 && extIndex !== list[i].length - extLen) {
                list[i] = list[i].substring(0, extIndex + extLen)
            }
        }

    }

    /**
     * Resolve the full classpath argument list for this process. This method will resolve all Mojang-declared
     * libraries as well as the libraries declared by the version. Since mods are permitted to declare libraries,
     * this method requires all enabled mods as an input
     * 
     * @param {Array.<Object>} mods An array of enabled mods which will be launched with this process.
     * @param {string} tempNativePath The path to store the native libraries.
     * @returns {Array.<string>} An array containing the paths of each library required by this process.
     */
    classpathArg(mods, tempNativePath) {
        let cpArgs = []

        if (!mcVersionAtLeast('1.17', this.version.rawVersion.minecraftVersion) || this.usingFabricLoader) {
            // Add the version.jar to the classpath.
            // Must not be added to the classpath for Forge 1.17+.
            const version = this.vanillaManifest.id
            cpArgs.push(path.join(this.commonDir, 'versions', version, version + '.jar'))
        }


        if (this.usingLiteLoader) {
            cpArgs.push(this.llPath)
        }

        // Resolve the Mojang declared libraries.
        const mojangLibs = this._resolveMojangLibraries(tempNativePath)

        // Resolve the version declared libraries.
        const versionLibs = this._resolveVersionLibraries(mods)

        // Merge libraries, version libs with the same
        // maven identifier will override the mojang ones.
        // Ex. 1.7.10 forge overrides mojang's guava with newer version.
        const finalLibs = { ...mojangLibs, ...versionLibs }
        cpArgs = cpArgs.concat(Object.values(finalLibs))

        this._processClassPathList(cpArgs)

        return cpArgs
    }

    /**
     * Resolve the libraries defined by Mojang's version data. This method will also extract
     * native libraries and point to the correct location for its classpath.
     * 
     * TODO - clean up function
     * 
     * @param {string} tempNativePath The path to store the native libraries.
     * @returns {{[id: string]: string}} An object containing the paths of each library mojang declares.
     */
    _resolveMojangLibraries(tempNativePath) {
        const nativesRegex = /.+:natives-([^-]+)(?:-(.+))?/
        const libs = {}

        // Newer Mojang manifests point java.library.path/SharedLibraryExtractPath/etc. at
        // subfolders of natives_directory (`${natives_directory}/java`, `/lwjgl`, `/netty`,
        // `/jna` — see _constructJVMArguments113's `natives_directory` case) instead of the
        // directory itself. We don't know ahead of time which of these a given library's native
        // belongs under, so every native gets written to the root AND to all of them.
        const nativeSubDirs = ['java', 'lwjgl', 'netty', 'jna']
        const nativeWriteTargets = [tempNativePath, ...nativeSubDirs.map(d => path.join(tempNativePath, d))]
        const writeNativeFile = (fileName, data) => {
            // Síncron (B3): la JVM s'inicia just després de `build()`; amb escriptura asíncrona podia carregar una DLL a mig escriure.
            for (const dir of nativeWriteTargets) {
                try {
                    fs.writeFileSync(path.join(dir, fileName), data)
                } catch (err) {
                    logger.error('Error while extracting native library:', err)
                }
            }
        }

        const libArr = this.vanillaManifest.libraries
        fs.ensureDirSync(tempNativePath)
        for (const dir of nativeWriteTargets) {
            fs.ensureDirSync(dir)
        }
        for (let i = 0; i < libArr.length; i++) {
            const lib = libArr[i]
            if (isLibraryCompatible(lib.rules, lib.natives)) {

                // Pre-1.19 has a natives object.
                if (lib.natives != null) {
                    // Extract the native library.
                    const exclusionArr = lib.extract != null ? lib.extract.exclude : ['META-INF/']
                    const artifact = lib.downloads.classifiers[lib.natives[getMojangOS()].replace('${arch}', process.arch.replace('x', ''))]

                    // Location of native zip.
                    const to = path.join(this.libPath, artifact.path)

                    let zip = new AdmZip(to)
                    let zipEntries = zip.getEntries()

                    // Unzip the native zip.
                    for (let i = 0; i < zipEntries.length; i++) {
                        const fileName = zipEntries[i].entryName

                        let shouldExclude = false

                        // Exclude noted files.
                        exclusionArr.forEach(function (exclusion) {
                            if (fileName.indexOf(exclusion) > -1) {
                                shouldExclude = true
                            }
                        })

                        // Extract the file, guarding against zip-slip path traversal.
                        if (!shouldExclude) {
                            const destPath = path.join(tempNativePath, fileName)
                            if (!path.resolve(destPath).startsWith(path.resolve(tempNativePath))) {
                                logger.warn(`Skipping native entry with unsafe path: ${fileName}`)
                            } else {
                                writeNativeFile(fileName, zipEntries[i].getData())
                            }
                        }

                    }
                }
                // 1.19+ logic
                else if (lib.name.includes('natives-')) {

                    const regexTest = nativesRegex.exec(lib.name)
                    // const os = regexTest[1]
                    const arch = regexTest[2] ?? 'x64'

                    if (arch != process.arch) {
                        continue
                    }

                    // Extract the native library.
                    const exclusionArr = lib.extract != null ? lib.extract.exclude : ['META-INF/', '.git', '.sha1']
                    const artifact = lib.downloads.artifact

                    // Location of native zip.
                    const to = path.join(this.libPath, artifact.path)

                    let zip = new AdmZip(to)
                    let zipEntries = zip.getEntries()

                    // Unzip the native zip.
                    for (let i = 0; i < zipEntries.length; i++) {
                        if (zipEntries[i].isDirectory) {
                            continue
                        }

                        const fileName = zipEntries[i].entryName

                        let shouldExclude = false

                        // Exclude noted files.
                        exclusionArr.forEach(function (exclusion) {
                            if (fileName.indexOf(exclusion) > -1) {
                                shouldExclude = true
                            }
                        })

                        const extractName = fileName.includes('/') ? fileName.substring(fileName.lastIndexOf('/')) : fileName

                        // Extract the file.
                        if (!shouldExclude) {
                            writeNativeFile(extractName, zipEntries[i].getData())
                        }

                    }
                }
                // No natives
                else {
                    const dlInfo = lib.downloads
                    const artifact = dlInfo.artifact
                    const to = path.join(this.libPath, artifact.path)
                    const versionIndependentId = lib.name.substring(0, lib.name.lastIndexOf(':'))
                    libs[versionIndependentId] = to
                }
            }
        }

        return libs
    }

    /**
     * Resolve the libraries declared by this version in order to add them to the classpath.
     * This method will also check each enabled mod for libraries, as mods are permitted to
     * declare libraries.
     * 
     * @param {Array.<Object>} mods An array of enabled mods which will be launched with this process.
     * @returns {{[id: string]: string}} An object containing the paths of each library this version requires.
     */
    _resolveVersionLibraries(mods) {
        const mdls = this.version.modules
        let libs = {}

        // Locate Forge/Fabric/Libraries
        for (let mdl of mdls) {
            const type = mdl.rawModule.type
            if (type === Type.ForgeHosted || type === Type.Fabric || type === Type.Library) {
                // NeoNebula: el mòdul NeoForge ModLoader porta `classpath: false` i no ha d'anar al classpath (crash a l'inici).
                if (mdl.rawModule.classpath !== false) {
                    libs[mdl.getVersionlessMavenIdentifier()] = mdl.getPath()
                }
                if (mdl.subModules.length > 0) {
                    const res = this._resolveModuleLibraries(mdl)
                    libs = { ...libs, ...res }
                }
            }
        }

        //Check for any libraries in our mod list.
        for (let i = 0; i < mods.length; i++) {
            if (mods[i].subModules?.length > 0) {
                const res = this._resolveModuleLibraries(mods[i])
                libs = { ...libs, ...res }
            }
        }

        return libs
    }

    /**
     * Recursively resolve the path of each library required by this module.
     * 
     * @param {Object} mdl A module object from the version's distro index.
     * @returns {{[id: string]: string}} An object containing the paths of each library this module requires.
     */
    _resolveModuleLibraries(mdl) {
        if (!mdl.subModules.length > 0) {
            return {}
        }
        let libs = {}
        for (let sm of mdl.subModules) {
            if (sm.rawModule.type === Type.Library) {

                if (sm.rawModule.classpath ?? true) {
                    libs[sm.getVersionlessMavenIdentifier()] = sm.getPath()
                }
            }
            // If this module has submodules, we need to resolve the libraries for those.
            // To avoid unnecessary recursive calls, base case is checked here.
            if (mdl.subModules.length > 0) {
                const res = this._resolveModuleLibraries(sm)
                libs = { ...libs, ...res }
            }
        }
        return libs
    }

}

module.exports = ProcessBuilder
