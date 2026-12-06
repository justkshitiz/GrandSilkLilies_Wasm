/* @ts-self-types="./lily_wasm.d.ts" */

export class SceneEngine {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        SceneEngineFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_sceneengine_free(ptr, 0);
    }
    /**
     * @returns {Uint8Array}
     */
    conn() {
        const ret = wasm.sceneengine_conn(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    const_lines() {
        const ret = wasm.sceneengine_const_lines(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    ff_view() {
        const ret = wasm.sceneengine_ff_view(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    glow() {
        const ret = wasm.sceneengine_glow(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    hair() {
        const ret = wasm.sceneengine_hair(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    halo() {
        const ret = wasm.sceneengine_halo(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    koi() {
        const ret = wasm.sceneengine_koi(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    koi_wake() {
        const ret = wasm.sceneengine_koi_wake(this.__wbg_ptr);
        return ret;
    }
    constructor() {
        const ret = wasm.sceneengine_new();
        this.__wbg_ptr = ret;
        SceneEngineFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    optimize_for_mobile() {
        wasm.sceneengine_optimize_for_mobile(this.__wbg_ptr);
    }
    /**
     * @returns {Uint8Array}
     */
    pts() {
        const ret = wasm.sceneengine_pts(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    refl_pts() {
        const ret = wasm.sceneengine_refl_pts(this.__wbg_ptr);
        return ret;
    }
    release_static_buffers() {
        wasm.sceneengine_release_static_buffers(this.__wbg_ptr);
    }
    /**
     * @param {number} ndc_x
     * @param {number} ndc_y
     * @param {Float64Array | number[]} r
     * @param {number} zoom
     * @param {number} asp
     * @param {number} pan_x
     * @param {number} pan_y
     */
    spawn_firefly(ndc_x, ndc_y, r, zoom, asp, pan_x, pan_y) {
        const val2 = +ndc_x;
        const val3 = +ndc_y;
        const val4 = +zoom;
        const val5 = +asp;
        const val6 = +pan_x;
        const val7 = +pan_y;
        const ptr0 = passArrayF64ToWasm0(r, wasm.__wbindgen_export);
        const len0 = WASM_VECTOR_LEN;
        wasm.sceneengine_spawn_firefly(this.__wbg_ptr, val2, val3, ptr0, len0, val4, val5, val6, val7);
    }
    /**
     * @param {number} t
     * @param {number} open_t
     * @param {number} grand_t
     * @returns {Float32Array}
     */
    update_actors(t, open_t, grand_t) {
        const ret = wasm.sceneengine_update_actors(this.__wbg_ptr, t, open_t, grand_t);
        return ret;
    }
    /**
     * @param {number} dt
     * @param {number} t
     * @returns {number}
     */
    update_fireflies(dt, t) {
        const ret = wasm.sceneengine_update_fireflies(this.__wbg_ptr, dt, t);
        return ret >>> 0;
    }
    /**
     * @returns {Uint8Array}
     */
    water() {
        const ret = wasm.sceneengine_water(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {Uint8Array}
     */
    water_top() {
        const ret = wasm.sceneengine_water_top(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose) SceneEngine.prototype[Symbol.dispose] = SceneEngine.prototype.free;
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(F32)) -> NamedExternref("Float32Array")`.
            const ret = getArrayF32FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(U8)) -> NamedExternref("Uint8Array")`.
            const ret = getArrayU8FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./lily_wasm_bg.js": import0,
    };
}

const SceneEngineFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_sceneengine_free(ptr, 1));

function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function passArrayF64ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 8, 8) >>> 0;
    getFloat64ArrayMemory0().set(arg, ptr / 8);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedFloat32ArrayMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('lily_wasm_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
