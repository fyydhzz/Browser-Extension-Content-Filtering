var AegisWeb = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __commonJS = (cb, mod) => function __require2() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/regenerator-runtime/runtime.js
  var require_runtime = __commonJS({
    "node_modules/regenerator-runtime/runtime.js"(exports, module) {
      var runtime = function(exports2) {
        "use strict";
        var Op = Object.prototype;
        var hasOwn = Op.hasOwnProperty;
        var defineProperty = Object.defineProperty || function(obj, key, desc) {
          obj[key] = desc.value;
        };
        var undefined2;
        var $Symbol = typeof Symbol === "function" ? Symbol : {};
        var iteratorSymbol = $Symbol.iterator || "@@iterator";
        var asyncIteratorSymbol = $Symbol.asyncIterator || "@@asyncIterator";
        var toStringTagSymbol = $Symbol.toStringTag || "@@toStringTag";
        function define(obj, key, value) {
          Object.defineProperty(obj, key, {
            value,
            enumerable: true,
            configurable: true,
            writable: true
          });
          return obj[key];
        }
        try {
          define({}, "");
        } catch (err) {
          define = function(obj, key, value) {
            return obj[key] = value;
          };
        }
        function wrap(innerFn, outerFn, self, tryLocsList) {
          var protoGenerator = outerFn && outerFn.prototype instanceof Generator ? outerFn : Generator;
          var generator = Object.create(protoGenerator.prototype);
          var context = new Context(tryLocsList || []);
          defineProperty(generator, "_invoke", { value: makeInvokeMethod(innerFn, self, context) });
          return generator;
        }
        exports2.wrap = wrap;
        function tryCatch(fn, obj, arg) {
          try {
            return { type: "normal", arg: fn.call(obj, arg) };
          } catch (err) {
            return { type: "throw", arg: err };
          }
        }
        var GenStateSuspendedStart = "suspendedStart";
        var GenStateSuspendedYield = "suspendedYield";
        var GenStateExecuting = "executing";
        var GenStateCompleted = "completed";
        var ContinueSentinel = {};
        function Generator() {
        }
        function GeneratorFunction() {
        }
        function GeneratorFunctionPrototype() {
        }
        var IteratorPrototype = {};
        define(IteratorPrototype, iteratorSymbol, function() {
          return this;
        });
        var getProto = Object.getPrototypeOf;
        var NativeIteratorPrototype = getProto && getProto(getProto(values([])));
        if (NativeIteratorPrototype && NativeIteratorPrototype !== Op && hasOwn.call(NativeIteratorPrototype, iteratorSymbol)) {
          IteratorPrototype = NativeIteratorPrototype;
        }
        var Gp = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(IteratorPrototype);
        GeneratorFunction.prototype = GeneratorFunctionPrototype;
        defineProperty(Gp, "constructor", { value: GeneratorFunctionPrototype, configurable: true });
        defineProperty(
          GeneratorFunctionPrototype,
          "constructor",
          { value: GeneratorFunction, configurable: true }
        );
        GeneratorFunction.displayName = define(
          GeneratorFunctionPrototype,
          toStringTagSymbol,
          "GeneratorFunction"
        );
        function defineIteratorMethods(prototype) {
          ["next", "throw", "return"].forEach(function(method) {
            define(prototype, method, function(arg) {
              return this._invoke(method, arg);
            });
          });
        }
        exports2.isGeneratorFunction = function(genFun) {
          var ctor = typeof genFun === "function" && genFun.constructor;
          return ctor ? ctor === GeneratorFunction || // For the native GeneratorFunction constructor, the best we can
          // do is to check its .name property.
          (ctor.displayName || ctor.name) === "GeneratorFunction" : false;
        };
        exports2.mark = function(genFun) {
          if (Object.setPrototypeOf) {
            Object.setPrototypeOf(genFun, GeneratorFunctionPrototype);
          } else {
            genFun.__proto__ = GeneratorFunctionPrototype;
            define(genFun, toStringTagSymbol, "GeneratorFunction");
          }
          genFun.prototype = Object.create(Gp);
          return genFun;
        };
        exports2.awrap = function(arg) {
          return { __await: arg };
        };
        function AsyncIterator(generator, PromiseImpl) {
          function invoke(method, arg, resolve, reject) {
            var record = tryCatch(generator[method], generator, arg);
            if (record.type === "throw") {
              reject(record.arg);
            } else {
              var result = record.arg;
              var value = result.value;
              if (value && typeof value === "object" && hasOwn.call(value, "__await")) {
                return PromiseImpl.resolve(value.__await).then(function(value2) {
                  invoke("next", value2, resolve, reject);
                }, function(err) {
                  invoke("throw", err, resolve, reject);
                });
              }
              return PromiseImpl.resolve(value).then(function(unwrapped) {
                result.value = unwrapped;
                resolve(result);
              }, function(error) {
                return invoke("throw", error, resolve, reject);
              });
            }
          }
          var previousPromise;
          function enqueue(method, arg) {
            function callInvokeWithMethodAndArg() {
              return new PromiseImpl(function(resolve, reject) {
                invoke(method, arg, resolve, reject);
              });
            }
            return previousPromise = // If enqueue has been called before, then we want to wait until
            // all previous Promises have been resolved before calling invoke,
            // so that results are always delivered in the correct order. If
            // enqueue has not been called before, then it is important to
            // call invoke immediately, without waiting on a callback to fire,
            // so that the async generator function has the opportunity to do
            // any necessary setup in a predictable way. This predictability
            // is why the Promise constructor synchronously invokes its
            // executor callback, and why async functions synchronously
            // execute code before the first await. Since we implement simple
            // async functions in terms of async generators, it is especially
            // important to get this right, even though it requires care.
            previousPromise ? previousPromise.then(
              callInvokeWithMethodAndArg,
              // Avoid propagating failures to Promises returned by later
              // invocations of the iterator.
              callInvokeWithMethodAndArg
            ) : callInvokeWithMethodAndArg();
          }
          defineProperty(this, "_invoke", { value: enqueue });
        }
        defineIteratorMethods(AsyncIterator.prototype);
        define(AsyncIterator.prototype, asyncIteratorSymbol, function() {
          return this;
        });
        exports2.AsyncIterator = AsyncIterator;
        exports2.async = function(innerFn, outerFn, self, tryLocsList, PromiseImpl) {
          if (PromiseImpl === void 0) PromiseImpl = Promise;
          var iter = new AsyncIterator(
            wrap(innerFn, outerFn, self, tryLocsList),
            PromiseImpl
          );
          return exports2.isGeneratorFunction(outerFn) ? iter : iter.next().then(function(result) {
            return result.done ? result.value : iter.next();
          });
        };
        function makeInvokeMethod(innerFn, self, context) {
          var state = GenStateSuspendedStart;
          return function invoke(method, arg) {
            if (state === GenStateExecuting) {
              throw new Error("Generator is already running");
            }
            if (state === GenStateCompleted) {
              if (method === "throw") {
                throw arg;
              }
              return doneResult();
            }
            context.method = method;
            context.arg = arg;
            while (true) {
              var delegate = context.delegate;
              if (delegate) {
                var delegateResult = maybeInvokeDelegate(delegate, context);
                if (delegateResult) {
                  if (delegateResult === ContinueSentinel) continue;
                  return delegateResult;
                }
              }
              if (context.method === "next") {
                context.sent = context._sent = context.arg;
              } else if (context.method === "throw") {
                if (state === GenStateSuspendedStart) {
                  state = GenStateCompleted;
                  throw context.arg;
                }
                context.dispatchException(context.arg);
              } else if (context.method === "return") {
                context.abrupt("return", context.arg);
              }
              state = GenStateExecuting;
              var record = tryCatch(innerFn, self, context);
              if (record.type === "normal") {
                state = context.done ? GenStateCompleted : GenStateSuspendedYield;
                if (record.arg === ContinueSentinel) {
                  continue;
                }
                return {
                  value: record.arg,
                  done: context.done
                };
              } else if (record.type === "throw") {
                state = GenStateCompleted;
                context.method = "throw";
                context.arg = record.arg;
              }
            }
          };
        }
        function maybeInvokeDelegate(delegate, context) {
          var methodName = context.method;
          var method = delegate.iterator[methodName];
          if (method === undefined2) {
            context.delegate = null;
            if (methodName === "throw" && delegate.iterator["return"]) {
              context.method = "return";
              context.arg = undefined2;
              maybeInvokeDelegate(delegate, context);
              if (context.method === "throw") {
                return ContinueSentinel;
              }
            }
            if (methodName !== "return") {
              context.method = "throw";
              context.arg = new TypeError(
                "The iterator does not provide a '" + methodName + "' method"
              );
            }
            return ContinueSentinel;
          }
          var record = tryCatch(method, delegate.iterator, context.arg);
          if (record.type === "throw") {
            context.method = "throw";
            context.arg = record.arg;
            context.delegate = null;
            return ContinueSentinel;
          }
          var info = record.arg;
          if (!info) {
            context.method = "throw";
            context.arg = new TypeError("iterator result is not an object");
            context.delegate = null;
            return ContinueSentinel;
          }
          if (info.done) {
            context[delegate.resultName] = info.value;
            context.next = delegate.nextLoc;
            if (context.method !== "return") {
              context.method = "next";
              context.arg = undefined2;
            }
          } else {
            return info;
          }
          context.delegate = null;
          return ContinueSentinel;
        }
        defineIteratorMethods(Gp);
        define(Gp, toStringTagSymbol, "Generator");
        define(Gp, iteratorSymbol, function() {
          return this;
        });
        define(Gp, "toString", function() {
          return "[object Generator]";
        });
        function pushTryEntry(locs) {
          var entry = { tryLoc: locs[0] };
          if (1 in locs) {
            entry.catchLoc = locs[1];
          }
          if (2 in locs) {
            entry.finallyLoc = locs[2];
            entry.afterLoc = locs[3];
          }
          this.tryEntries.push(entry);
        }
        function resetTryEntry(entry) {
          var record = entry.completion || {};
          record.type = "normal";
          delete record.arg;
          entry.completion = record;
        }
        function Context(tryLocsList) {
          this.tryEntries = [{ tryLoc: "root" }];
          tryLocsList.forEach(pushTryEntry, this);
          this.reset(true);
        }
        exports2.keys = function(val) {
          var object = Object(val);
          var keys = [];
          for (var key in object) {
            keys.push(key);
          }
          keys.reverse();
          return function next() {
            while (keys.length) {
              var key2 = keys.pop();
              if (key2 in object) {
                next.value = key2;
                next.done = false;
                return next;
              }
            }
            next.done = true;
            return next;
          };
        };
        function values(iterable) {
          if (iterable) {
            var iteratorMethod = iterable[iteratorSymbol];
            if (iteratorMethod) {
              return iteratorMethod.call(iterable);
            }
            if (typeof iterable.next === "function") {
              return iterable;
            }
            if (!isNaN(iterable.length)) {
              var i = -1, next = function next2() {
                while (++i < iterable.length) {
                  if (hasOwn.call(iterable, i)) {
                    next2.value = iterable[i];
                    next2.done = false;
                    return next2;
                  }
                }
                next2.value = undefined2;
                next2.done = true;
                return next2;
              };
              return next.next = next;
            }
          }
          return { next: doneResult };
        }
        exports2.values = values;
        function doneResult() {
          return { value: undefined2, done: true };
        }
        Context.prototype = {
          constructor: Context,
          reset: function(skipTempReset) {
            this.prev = 0;
            this.next = 0;
            this.sent = this._sent = undefined2;
            this.done = false;
            this.delegate = null;
            this.method = "next";
            this.arg = undefined2;
            this.tryEntries.forEach(resetTryEntry);
            if (!skipTempReset) {
              for (var name in this) {
                if (name.charAt(0) === "t" && hasOwn.call(this, name) && !isNaN(+name.slice(1))) {
                  this[name] = undefined2;
                }
              }
            }
          },
          stop: function() {
            this.done = true;
            var rootEntry = this.tryEntries[0];
            var rootRecord = rootEntry.completion;
            if (rootRecord.type === "throw") {
              throw rootRecord.arg;
            }
            return this.rval;
          },
          dispatchException: function(exception) {
            if (this.done) {
              throw exception;
            }
            var context = this;
            function handle(loc, caught) {
              record.type = "throw";
              record.arg = exception;
              context.next = loc;
              if (caught) {
                context.method = "next";
                context.arg = undefined2;
              }
              return !!caught;
            }
            for (var i = this.tryEntries.length - 1; i >= 0; --i) {
              var entry = this.tryEntries[i];
              var record = entry.completion;
              if (entry.tryLoc === "root") {
                return handle("end");
              }
              if (entry.tryLoc <= this.prev) {
                var hasCatch = hasOwn.call(entry, "catchLoc");
                var hasFinally = hasOwn.call(entry, "finallyLoc");
                if (hasCatch && hasFinally) {
                  if (this.prev < entry.catchLoc) {
                    return handle(entry.catchLoc, true);
                  } else if (this.prev < entry.finallyLoc) {
                    return handle(entry.finallyLoc);
                  }
                } else if (hasCatch) {
                  if (this.prev < entry.catchLoc) {
                    return handle(entry.catchLoc, true);
                  }
                } else if (hasFinally) {
                  if (this.prev < entry.finallyLoc) {
                    return handle(entry.finallyLoc);
                  }
                } else {
                  throw new Error("try statement without catch or finally");
                }
              }
            }
          },
          abrupt: function(type, arg) {
            for (var i = this.tryEntries.length - 1; i >= 0; --i) {
              var entry = this.tryEntries[i];
              if (entry.tryLoc <= this.prev && hasOwn.call(entry, "finallyLoc") && this.prev < entry.finallyLoc) {
                var finallyEntry = entry;
                break;
              }
            }
            if (finallyEntry && (type === "break" || type === "continue") && finallyEntry.tryLoc <= arg && arg <= finallyEntry.finallyLoc) {
              finallyEntry = null;
            }
            var record = finallyEntry ? finallyEntry.completion : {};
            record.type = type;
            record.arg = arg;
            if (finallyEntry) {
              this.method = "next";
              this.next = finallyEntry.finallyLoc;
              return ContinueSentinel;
            }
            return this.complete(record);
          },
          complete: function(record, afterLoc) {
            if (record.type === "throw") {
              throw record.arg;
            }
            if (record.type === "break" || record.type === "continue") {
              this.next = record.arg;
            } else if (record.type === "return") {
              this.rval = this.arg = record.arg;
              this.method = "return";
              this.next = "end";
            } else if (record.type === "normal" && afterLoc) {
              this.next = afterLoc;
            }
            return ContinueSentinel;
          },
          finish: function(finallyLoc) {
            for (var i = this.tryEntries.length - 1; i >= 0; --i) {
              var entry = this.tryEntries[i];
              if (entry.finallyLoc === finallyLoc) {
                this.complete(entry.completion, entry.afterLoc);
                resetTryEntry(entry);
                return ContinueSentinel;
              }
            }
          },
          "catch": function(tryLoc) {
            for (var i = this.tryEntries.length - 1; i >= 0; --i) {
              var entry = this.tryEntries[i];
              if (entry.tryLoc === tryLoc) {
                var record = entry.completion;
                if (record.type === "throw") {
                  var thrown = record.arg;
                  resetTryEntry(entry);
                }
                return thrown;
              }
            }
            throw new Error("illegal catch attempt");
          },
          delegateYield: function(iterable, resultName, nextLoc) {
            this.delegate = {
              iterator: values(iterable),
              resultName,
              nextLoc
            };
            if (this.method === "next") {
              this.arg = undefined2;
            }
            return ContinueSentinel;
          }
        };
        return exports2;
      }(
        // If this script is executing as a CommonJS module, use module.exports
        // as the regeneratorRuntime namespace. Otherwise create a new empty
        // object. Either way, the resulting object will be used to initialize
        // the regeneratorRuntime variable at the top of this file.
        typeof module === "object" ? module.exports : {}
      );
      try {
        regeneratorRuntime = runtime;
      } catch (accidentalStrictMode) {
        if (typeof globalThis === "object") {
          globalThis.regeneratorRuntime = runtime;
        } else {
          Function("r", "regeneratorRuntime = r")(runtime);
        }
      }
    }
  });

  // node_modules/tesseract.js/src/utils/getId.js
  var require_getId = __commonJS({
    "node_modules/tesseract.js/src/utils/getId.js"(exports, module) {
      module.exports = (prefix, cnt) => `${prefix}-${cnt}-${Math.random().toString(16).slice(3, 8)}`;
    }
  });

  // node_modules/tesseract.js/src/createJob.js
  var require_createJob = __commonJS({
    "node_modules/tesseract.js/src/createJob.js"(exports, module) {
      var getId = require_getId();
      var jobCounter = 0;
      module.exports = ({
        id: _id,
        action,
        payload = {}
      }) => {
        let id = _id;
        if (typeof id === "undefined") {
          id = getId("Job", jobCounter);
          jobCounter += 1;
        }
        return {
          id,
          action,
          payload
        };
      };
    }
  });

  // node_modules/tesseract.js/src/utils/log.js
  var require_log = __commonJS({
    "node_modules/tesseract.js/src/utils/log.js"(exports) {
      var logging = false;
      exports.logging = logging;
      exports.setLogging = (_logging) => {
        logging = _logging;
      };
      exports.log = (...args) => logging ? console.log.apply(exports, args) : null;
    }
  });

  // node_modules/tesseract.js/src/createScheduler.js
  var require_createScheduler = __commonJS({
    "node_modules/tesseract.js/src/createScheduler.js"(exports, module) {
      var createJob = require_createJob();
      var { log: log2 } = require_log();
      var getId = require_getId();
      var schedulerCounter = 0;
      module.exports = () => {
        const id = getId("Scheduler", schedulerCounter);
        const workers = {};
        const runningWorkers = {};
        let jobQueue = [];
        schedulerCounter += 1;
        const getQueueLen = () => jobQueue.length;
        const getNumWorkers = () => Object.keys(workers).length;
        const dequeue = () => {
          if (jobQueue.length !== 0) {
            const wIds = Object.keys(workers);
            for (let i = 0; i < wIds.length; i += 1) {
              if (typeof runningWorkers[wIds[i]] === "undefined") {
                jobQueue[0](workers[wIds[i]]);
                break;
              }
            }
          }
        };
        const queue = (action, payload) => new Promise((resolve, reject) => {
          const job = createJob({ action, payload });
          jobQueue.push(async (w) => {
            jobQueue.shift();
            runningWorkers[w.id] = job;
            try {
              resolve(await w[action].apply(exports, [...payload, job.id]));
            } catch (err) {
              reject(err);
            } finally {
              delete runningWorkers[w.id];
              dequeue();
            }
          });
          log2(`[${id}]: Add ${job.id} to JobQueue`);
          log2(`[${id}]: JobQueue length=${jobQueue.length}`);
          dequeue();
        });
        const addWorker = (w) => {
          workers[w.id] = w;
          log2(`[${id}]: Add ${w.id}`);
          log2(`[${id}]: Number of workers=${getNumWorkers()}`);
          dequeue();
          return w.id;
        };
        const addJob = async (action, ...payload) => {
          if (getNumWorkers() === 0) {
            throw Error(`[${id}]: You need to have at least one worker before adding jobs`);
          }
          return queue(action, payload);
        };
        const terminate = async () => {
          Object.keys(workers).forEach(async (wid) => {
            await workers[wid].terminate();
          });
          jobQueue = [];
        };
        return {
          addWorker,
          addJob,
          terminate,
          getQueueLen,
          getNumWorkers
        };
      };
    }
  });

  // node_modules/is-electron/index.js
  var require_is_electron = __commonJS({
    "node_modules/is-electron/index.js"(exports, module) {
      function isElectron() {
        if (typeof window !== "undefined" && typeof window.process === "object" && window.process.type === "renderer") {
          return true;
        }
        if (typeof process !== "undefined" && typeof process.versions === "object" && !!process.versions.electron) {
          return true;
        }
        if (typeof navigator === "object" && typeof navigator.userAgent === "string" && navigator.userAgent.indexOf("Electron") >= 0) {
          return true;
        }
        return false;
      }
      module.exports = isElectron;
    }
  });

  // node_modules/tesseract.js/src/utils/getEnvironment.js
  var require_getEnvironment = __commonJS({
    "node_modules/tesseract.js/src/utils/getEnvironment.js"(exports, module) {
      var isElectron = require_is_electron();
      module.exports = (key) => {
        const env = {};
        if (typeof WorkerGlobalScope !== "undefined") {
          env.type = "webworker";
        } else if (isElectron()) {
          env.type = "electron";
        } else if (typeof document === "object") {
          env.type = "browser";
        } else if (typeof process === "object" && typeof __require === "function") {
          env.type = "node";
        }
        if (typeof key === "undefined") {
          return env;
        }
        return env[key];
      };
    }
  });

  // node_modules/tesseract.js/src/utils/resolvePaths.js
  var require_resolvePaths = __commonJS({
    "node_modules/tesseract.js/src/utils/resolvePaths.js"(exports, module) {
      var isBrowser = require_getEnvironment()("type") === "browser";
      var resolveURL = isBrowser ? (s) => new URL(s, window.location.href).href : (s) => s;
      module.exports = (options) => {
        const opts = { ...options };
        ["corePath", "workerPath", "langPath"].forEach((key) => {
          if (options[key]) {
            opts[key] = resolveURL(opts[key]);
          }
        });
        return opts;
      };
    }
  });

  // node_modules/tesseract.js/src/utils/circularize.js
  var require_circularize = __commonJS({
    "node_modules/tesseract.js/src/utils/circularize.js"(exports, module) {
      module.exports = (page) => {
        const blocks = [];
        const paragraphs = [];
        const lines = [];
        const words = [];
        const symbols = [];
        if (page.blocks) {
          page.blocks.forEach((block) => {
            block.paragraphs.forEach((paragraph) => {
              paragraph.lines.forEach((line) => {
                line.words.forEach((word) => {
                  word.symbols.forEach((sym) => {
                    symbols.push({
                      ...sym,
                      page,
                      block,
                      paragraph,
                      line,
                      word
                    });
                  });
                  words.push({
                    ...word,
                    page,
                    block,
                    paragraph,
                    line
                  });
                });
                lines.push({
                  ...line,
                  page,
                  block,
                  paragraph
                });
              });
              paragraphs.push({
                ...paragraph,
                page,
                block
              });
            });
            blocks.push({
              ...block,
              page
            });
          });
        }
        return {
          ...page,
          blocks,
          paragraphs,
          lines,
          words,
          symbols
        };
      };
    }
  });

  // node_modules/tesseract.js/src/constants/OEM.js
  var require_OEM = __commonJS({
    "node_modules/tesseract.js/src/constants/OEM.js"(exports, module) {
      module.exports = {
        TESSERACT_ONLY: 0,
        LSTM_ONLY: 1,
        TESSERACT_LSTM_COMBINED: 2,
        DEFAULT: 3
      };
    }
  });

  // node_modules/tesseract.js/package.json
  var require_package = __commonJS({
    "node_modules/tesseract.js/package.json"(exports, module) {
      module.exports = {
        name: "tesseract.js",
        version: "5.1.1",
        description: "Pure Javascript Multilingual OCR",
        main: "src/index.js",
        types: "src/index.d.ts",
        unpkg: "dist/tesseract.min.js",
        jsdelivr: "dist/tesseract.min.js",
        scripts: {
          start: "node scripts/server.js",
          build: "rimraf dist && webpack --config scripts/webpack.config.prod.js && rollup -c scripts/rollup.esm.mjs",
          "profile:tesseract": "webpack-bundle-analyzer dist/tesseract-stats.json",
          "profile:worker": "webpack-bundle-analyzer dist/worker-stats.json",
          prepublishOnly: "npm run build",
          wait: "rimraf dist && wait-on http://localhost:3000/dist/tesseract.min.js",
          test: "npm-run-all -p -r start test:all",
          "test:all": "npm-run-all wait test:browser:* test:node:all",
          "test:node": "nyc mocha --exit --bail --require ./scripts/test-helper.js",
          "test:node:all": "npm run test:node -- ./tests/*.test.js",
          "test:browser-tpl": "mocha-headless-chrome -a incognito -a no-sandbox -a disable-setuid-sandbox -a disable-logging -t 300000",
          "test:browser:detect": "npm run test:browser-tpl -- -f ./tests/detect.test.html",
          "test:browser:recognize": "npm run test:browser-tpl -- -f ./tests/recognize.test.html",
          "test:browser:scheduler": "npm run test:browser-tpl -- -f ./tests/scheduler.test.html",
          "test:browser:FS": "npm run test:browser-tpl -- -f ./tests/FS.test.html",
          lint: "eslint src",
          "lint:fix": "eslint --fix src",
          postinstall: "opencollective-postinstall || true"
        },
        browser: {
          "./src/worker/node/index.js": "./src/worker/browser/index.js"
        },
        author: "",
        contributors: [
          "jeromewu"
        ],
        license: "Apache-2.0",
        devDependencies: {
          "@babel/core": "^7.21.4",
          "@babel/eslint-parser": "^7.21.3",
          "@babel/preset-env": "^7.21.4",
          "@rollup/plugin-commonjs": "^24.1.0",
          acorn: "^8.8.2",
          "babel-loader": "^9.1.2",
          buffer: "^6.0.3",
          cors: "^2.8.5",
          eslint: "^7.32.0",
          "eslint-config-airbnb-base": "^14.2.1",
          "eslint-plugin-import": "^2.27.5",
          "expect.js": "^0.3.1",
          express: "^4.18.2",
          mocha: "^10.2.0",
          "mocha-headless-chrome": "^4.0.0",
          "npm-run-all": "^4.1.5",
          nyc: "^15.1.0",
          rimraf: "^5.0.0",
          rollup: "^3.20.7",
          "wait-on": "^7.0.1",
          webpack: "^5.79.0",
          "webpack-bundle-analyzer": "^4.8.0",
          "webpack-cli": "^5.0.1",
          "webpack-dev-middleware": "^6.0.2",
          "rollup-plugin-sourcemaps": "^0.6.3"
        },
        dependencies: {
          "bmp-js": "^0.1.0",
          "idb-keyval": "^6.2.0",
          "is-electron": "^2.2.2",
          "is-url": "^1.2.4",
          "node-fetch": "^2.6.9",
          "opencollective-postinstall": "^2.0.3",
          "regenerator-runtime": "^0.13.3",
          "tesseract.js-core": "^5.1.1",
          "wasm-feature-detect": "^1.2.11",
          zlibjs: "^0.3.1"
        },
        overrides: {
          "@rollup/pluginutils": "^5.0.2"
        },
        repository: {
          type: "git",
          url: "https://github.com/naptha/tesseract.js.git"
        },
        bugs: {
          url: "https://github.com/naptha/tesseract.js/issues"
        },
        homepage: "https://github.com/naptha/tesseract.js",
        collective: {
          type: "opencollective",
          url: "https://opencollective.com/tesseractjs"
        }
      };
    }
  });

  // node_modules/tesseract.js/src/constants/defaultOptions.js
  var require_defaultOptions = __commonJS({
    "node_modules/tesseract.js/src/constants/defaultOptions.js"(exports, module) {
      module.exports = {
        /*
         * Use BlobURL for worker script by default
         * TODO: remove this option
         *
         */
        workerBlobURL: true,
        logger: () => {
        }
      };
    }
  });

  // node_modules/tesseract.js/src/worker/browser/defaultOptions.js
  var require_defaultOptions2 = __commonJS({
    "node_modules/tesseract.js/src/worker/browser/defaultOptions.js"(exports, module) {
      var version = require_package().version;
      var defaultOptions = require_defaultOptions();
      module.exports = {
        ...defaultOptions,
        workerPath: `https://cdn.jsdelivr.net/npm/tesseract.js@v${version}/dist/worker.min.js`
      };
    }
  });

  // node_modules/tesseract.js/src/worker/browser/spawnWorker.js
  var require_spawnWorker = __commonJS({
    "node_modules/tesseract.js/src/worker/browser/spawnWorker.js"(exports, module) {
      module.exports = ({ workerPath, workerBlobURL }) => {
        let worker;
        if (Blob && URL && workerBlobURL) {
          const blob = new Blob([`importScripts("${workerPath}");`], {
            type: "application/javascript"
          });
          worker = new Worker(URL.createObjectURL(blob));
        } else {
          worker = new Worker(workerPath);
        }
        return worker;
      };
    }
  });

  // node_modules/tesseract.js/src/worker/browser/terminateWorker.js
  var require_terminateWorker = __commonJS({
    "node_modules/tesseract.js/src/worker/browser/terminateWorker.js"(exports, module) {
      module.exports = (worker) => {
        worker.terminate();
      };
    }
  });

  // node_modules/tesseract.js/src/worker/browser/onMessage.js
  var require_onMessage = __commonJS({
    "node_modules/tesseract.js/src/worker/browser/onMessage.js"(exports, module) {
      module.exports = (worker, handler) => {
        worker.onmessage = ({ data }) => {
          handler(data);
        };
      };
    }
  });

  // node_modules/tesseract.js/src/worker/browser/send.js
  var require_send = __commonJS({
    "node_modules/tesseract.js/src/worker/browser/send.js"(exports, module) {
      module.exports = async (worker, packet) => {
        worker.postMessage(packet);
      };
    }
  });

  // node_modules/tesseract.js/src/worker/browser/loadImage.js
  var require_loadImage = __commonJS({
    "node_modules/tesseract.js/src/worker/browser/loadImage.js"(exports, module) {
      var readFromBlobOrFile = (blob) => new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onload = () => {
          resolve(fileReader.result);
        };
        fileReader.onerror = ({ target: { error: { code } } }) => {
          reject(Error(`File could not be read! Code=${code}`));
        };
        fileReader.readAsArrayBuffer(blob);
      });
      var loadImage = async (image) => {
        let data = image;
        if (typeof image === "undefined") {
          return "undefined";
        }
        if (typeof image === "string") {
          if (/data:image\/([a-zA-Z]*);base64,([^"]*)/.test(image)) {
            data = atob(image.split(",")[1]).split("").map((c) => c.charCodeAt(0));
          } else {
            const resp = await fetch(image);
            data = await resp.arrayBuffer();
          }
        } else if (typeof HTMLElement !== "undefined" && image instanceof HTMLElement) {
          if (image.tagName === "IMG") {
            data = await loadImage(image.src);
          }
          if (image.tagName === "VIDEO") {
            data = await loadImage(image.poster);
          }
          if (image.tagName === "CANVAS") {
            await new Promise((resolve) => {
              image.toBlob(async (blob) => {
                data = await readFromBlobOrFile(blob);
                resolve();
              });
            });
          }
        } else if (typeof OffscreenCanvas !== "undefined" && image instanceof OffscreenCanvas) {
          const blob = await image.convertToBlob();
          data = await readFromBlobOrFile(blob);
        } else if (image instanceof File || image instanceof Blob) {
          data = await readFromBlobOrFile(image);
        }
        return new Uint8Array(data);
      };
      module.exports = loadImage;
    }
  });

  // node_modules/tesseract.js/src/worker/browser/index.js
  var require_browser = __commonJS({
    "node_modules/tesseract.js/src/worker/browser/index.js"(exports, module) {
      var defaultOptions = require_defaultOptions2();
      var spawnWorker = require_spawnWorker();
      var terminateWorker = require_terminateWorker();
      var onMessage = require_onMessage();
      var send = require_send();
      var loadImage = require_loadImage();
      module.exports = {
        defaultOptions,
        spawnWorker,
        terminateWorker,
        onMessage,
        send,
        loadImage
      };
    }
  });

  // node_modules/tesseract.js/src/createWorker.js
  var require_createWorker = __commonJS({
    "node_modules/tesseract.js/src/createWorker.js"(exports, module) {
      var resolvePaths = require_resolvePaths();
      var circularize = require_circularize();
      var createJob = require_createJob();
      var { log: log2 } = require_log();
      var getId = require_getId();
      var OEM = require_OEM();
      var {
        defaultOptions,
        spawnWorker,
        terminateWorker,
        onMessage,
        loadImage,
        send
      } = require_browser();
      var workerCounter = 0;
      module.exports = async (langs = "eng", oem = OEM.LSTM_ONLY, _options = {}, config = {}) => {
        const id = getId("Worker", workerCounter);
        const {
          logger,
          errorHandler,
          ...options
        } = resolvePaths({
          ...defaultOptions,
          ..._options
        });
        const resolves = {};
        const rejects = {};
        const currentLangs = typeof langs === "string" ? langs.split("+") : langs;
        let currentOem = oem;
        let currentConfig = config;
        const lstmOnlyCore = [OEM.DEFAULT, OEM.LSTM_ONLY].includes(oem) && !options.legacyCore;
        let workerResReject;
        let workerResResolve;
        const workerRes = new Promise((resolve, reject) => {
          workerResResolve = resolve;
          workerResReject = reject;
        });
        const workerError = (event) => {
          workerResReject(event.message);
        };
        let worker = spawnWorker(options);
        worker.onerror = workerError;
        workerCounter += 1;
        const setResolve = (promiseId, res) => {
          resolves[promiseId] = res;
        };
        const setReject = (promiseId, rej) => {
          rejects[promiseId] = rej;
        };
        const startJob = ({ id: jobId, action, payload }) => new Promise((resolve, reject) => {
          log2(`[${id}]: Start ${jobId}, action=${action}`);
          const promiseId = `${action}-${jobId}`;
          setResolve(promiseId, resolve);
          setReject(promiseId, reject);
          send(worker, {
            workerId: id,
            jobId,
            action,
            payload
          });
        });
        const load = () => console.warn("`load` is depreciated and should be removed from code (workers now come pre-loaded)");
        const loadInternal = (jobId) => startJob(createJob({
          id: jobId,
          action: "load",
          payload: { options: { lstmOnly: lstmOnlyCore, corePath: options.corePath, logging: options.logging } }
        }));
        const writeText = (path, text, jobId) => startJob(createJob({
          id: jobId,
          action: "FS",
          payload: { method: "writeFile", args: [path, text] }
        }));
        const readText = (path, jobId) => startJob(createJob({
          id: jobId,
          action: "FS",
          payload: { method: "readFile", args: [path, { encoding: "utf8" }] }
        }));
        const removeFile = (path, jobId) => startJob(createJob({
          id: jobId,
          action: "FS",
          payload: { method: "unlink", args: [path] }
        }));
        const FS = (method, args, jobId) => startJob(createJob({
          id: jobId,
          action: "FS",
          payload: { method, args }
        }));
        const loadLanguage = () => console.warn("`loadLanguage` is depreciated and should be removed from code (workers now come with language pre-loaded)");
        const loadLanguageInternal = (_langs, jobId) => startJob(createJob({
          id: jobId,
          action: "loadLanguage",
          payload: {
            langs: _langs,
            options: {
              langPath: options.langPath,
              dataPath: options.dataPath,
              cachePath: options.cachePath,
              cacheMethod: options.cacheMethod,
              gzip: options.gzip,
              lstmOnly: [OEM.DEFAULT, OEM.LSTM_ONLY].includes(currentOem) && !options.legacyLang
            }
          }
        }));
        const initialize = () => console.warn("`initialize` is depreciated and should be removed from code (workers now come pre-initialized)");
        const initializeInternal = (_langs, _oem, _config, jobId) => startJob(createJob({
          id: jobId,
          action: "initialize",
          payload: { langs: _langs, oem: _oem, config: _config }
        }));
        const reinitialize = (langs2 = "eng", oem2, config2, jobId) => {
          if (lstmOnlyCore && [OEM.TESSERACT_ONLY, OEM.TESSERACT_LSTM_COMBINED].includes(oem2)) throw Error("Legacy model requested but code missing.");
          const _oem = oem2 || currentOem;
          currentOem = _oem;
          const _config = config2 || currentConfig;
          currentConfig = _config;
          const langsArr = typeof langs2 === "string" ? langs2.split("+") : langs2;
          const _langs = langsArr.filter((x) => !currentLangs.includes(x));
          currentLangs.push(..._langs);
          if (_langs.length > 0) {
            return loadLanguageInternal(_langs, jobId).then(() => initializeInternal(langs2, _oem, _config, jobId));
          }
          return initializeInternal(langs2, _oem, _config, jobId);
        };
        const setParameters = (params = {}, jobId) => startJob(createJob({
          id: jobId,
          action: "setParameters",
          payload: { params }
        }));
        const recognize = async (image, opts = {}, output = {
          blocks: true,
          text: true,
          hocr: true,
          tsv: true
        }, jobId) => startJob(createJob({
          id: jobId,
          action: "recognize",
          payload: { image: await loadImage(image), options: opts, output }
        }));
        const getPDF = (title = "Tesseract OCR Result", textonly = false, jobId) => {
          console.log("`getPDF` function is depreciated. `recognize` option `savePDF` should be used instead.");
          return startJob(createJob({
            id: jobId,
            action: "getPDF",
            payload: { title, textonly }
          }));
        };
        const detect = async (image, jobId) => {
          if (lstmOnlyCore) throw Error("`worker.detect` requires Legacy model, which was not loaded.");
          return startJob(createJob({
            id: jobId,
            action: "detect",
            payload: { image: await loadImage(image) }
          }));
        };
        const terminate = async () => {
          if (worker !== null) {
            terminateWorker(worker);
            worker = null;
          }
          return Promise.resolve();
        };
        onMessage(worker, ({
          workerId,
          jobId,
          status,
          action,
          data
        }) => {
          const promiseId = `${action}-${jobId}`;
          if (status === "resolve") {
            log2(`[${workerId}]: Complete ${jobId}`);
            let d = data;
            if (action === "recognize") {
              d = circularize(data);
            } else if (action === "getPDF") {
              d = Array.from({ ...data, length: Object.keys(data).length });
            }
            resolves[promiseId]({ jobId, data: d });
          } else if (status === "reject") {
            rejects[promiseId](data);
            if (action === "load") workerResReject(data);
            if (errorHandler) {
              errorHandler(data);
            } else {
              throw Error(data);
            }
          } else if (status === "progress") {
            logger({ ...data, userJobId: jobId });
          }
        });
        const resolveObj = {
          id,
          worker,
          setResolve,
          setReject,
          load,
          writeText,
          readText,
          removeFile,
          FS,
          loadLanguage,
          initialize,
          reinitialize,
          setParameters,
          recognize,
          getPDF,
          detect,
          terminate
        };
        loadInternal().then(() => loadLanguageInternal(langs)).then(() => initializeInternal(langs, oem, config)).then(() => workerResResolve(resolveObj)).catch(() => {
        });
        return workerRes;
      };
    }
  });

  // node_modules/tesseract.js/src/Tesseract.js
  var require_Tesseract = __commonJS({
    "node_modules/tesseract.js/src/Tesseract.js"(exports, module) {
      var createWorker = require_createWorker();
      var recognize = async (image, langs, options) => {
        const worker = await createWorker(langs, 1, options);
        return worker.recognize(image).finally(async () => {
          await worker.terminate();
        });
      };
      var detect = async (image, options) => {
        const worker = await createWorker("osd", 0, options);
        return worker.detect(image).finally(async () => {
          await worker.terminate();
        });
      };
      module.exports = {
        recognize,
        detect
      };
    }
  });

  // node_modules/tesseract.js/src/constants/languages.js
  var require_languages = __commonJS({
    "node_modules/tesseract.js/src/constants/languages.js"(exports, module) {
      module.exports = {
        AFR: "afr",
        AMH: "amh",
        ARA: "ara",
        ASM: "asm",
        AZE: "aze",
        AZE_CYRL: "aze_cyrl",
        BEL: "bel",
        BEN: "ben",
        BOD: "bod",
        BOS: "bos",
        BUL: "bul",
        CAT: "cat",
        CEB: "ceb",
        CES: "ces",
        CHI_SIM: "chi_sim",
        CHI_TRA: "chi_tra",
        CHR: "chr",
        CYM: "cym",
        DAN: "dan",
        DEU: "deu",
        DZO: "dzo",
        ELL: "ell",
        ENG: "eng",
        ENM: "enm",
        EPO: "epo",
        EST: "est",
        EUS: "eus",
        FAS: "fas",
        FIN: "fin",
        FRA: "fra",
        FRK: "frk",
        FRM: "frm",
        GLE: "gle",
        GLG: "glg",
        GRC: "grc",
        GUJ: "guj",
        HAT: "hat",
        HEB: "heb",
        HIN: "hin",
        HRV: "hrv",
        HUN: "hun",
        IKU: "iku",
        IND: "ind",
        ISL: "isl",
        ITA: "ita",
        ITA_OLD: "ita_old",
        JAV: "jav",
        JPN: "jpn",
        KAN: "kan",
        KAT: "kat",
        KAT_OLD: "kat_old",
        KAZ: "kaz",
        KHM: "khm",
        KIR: "kir",
        KOR: "kor",
        KUR: "kur",
        LAO: "lao",
        LAT: "lat",
        LAV: "lav",
        LIT: "lit",
        MAL: "mal",
        MAR: "mar",
        MKD: "mkd",
        MLT: "mlt",
        MSA: "msa",
        MYA: "mya",
        NEP: "nep",
        NLD: "nld",
        NOR: "nor",
        ORI: "ori",
        PAN: "pan",
        POL: "pol",
        POR: "por",
        PUS: "pus",
        RON: "ron",
        RUS: "rus",
        SAN: "san",
        SIN: "sin",
        SLK: "slk",
        SLV: "slv",
        SPA: "spa",
        SPA_OLD: "spa_old",
        SQI: "sqi",
        SRP: "srp",
        SRP_LATN: "srp_latn",
        SWA: "swa",
        SWE: "swe",
        SYR: "syr",
        TAM: "tam",
        TEL: "tel",
        TGK: "tgk",
        TGL: "tgl",
        THA: "tha",
        TIR: "tir",
        TUR: "tur",
        UIG: "uig",
        UKR: "ukr",
        URD: "urd",
        UZB: "uzb",
        UZB_CYRL: "uzb_cyrl",
        VIE: "vie",
        YID: "yid"
      };
    }
  });

  // node_modules/tesseract.js/src/constants/PSM.js
  var require_PSM = __commonJS({
    "node_modules/tesseract.js/src/constants/PSM.js"(exports, module) {
      module.exports = {
        OSD_ONLY: "0",
        AUTO_OSD: "1",
        AUTO_ONLY: "2",
        AUTO: "3",
        SINGLE_COLUMN: "4",
        SINGLE_BLOCK_VERT_TEXT: "5",
        SINGLE_BLOCK: "6",
        SINGLE_LINE: "7",
        SINGLE_WORD: "8",
        CIRCLE_WORD: "9",
        SINGLE_CHAR: "10",
        SPARSE_TEXT: "11",
        SPARSE_TEXT_OSD: "12",
        RAW_LINE: "13"
      };
    }
  });

  // node_modules/tesseract.js/src/index.js
  var require_src = __commonJS({
    "node_modules/tesseract.js/src/index.js"(exports, module) {
      require_runtime();
      var createScheduler = require_createScheduler();
      var createWorker = require_createWorker();
      var Tesseract2 = require_Tesseract();
      var languages = require_languages();
      var OEM = require_OEM();
      var PSM = require_PSM();
      var { setLogging } = require_log();
      module.exports = {
        languages,
        OEM,
        PSM,
        createScheduler,
        createWorker,
        setLogging,
        ...Tesseract2
      };
    }
  });

  // content.js
  var import_tesseract = __toESM(require_src());

  // visual-intel.js
  var VISUAL_FUSION_DEFAULTS = {
    ADULT_PROB_CAP: 70,
    GAMBLING_PROB_CAP: 55,
    COMBINED_RAW_CAP: 70,
    MAX_WEIGHTED_VISUAL: 70,
    MAX_VISUAL_CORRELATION: 25,
    MAX_SOLO_VISUAL_PATH: 85,
    ISOLATED_VISUAL_RAW_MAX: 20,
    EXPLICIT_VISUAL_THRESHOLD: 0.88,
    ADULT_LOW_THRESHOLD: 0.45,
    ADULT_HIGH_THRESHOLD: 0.75,
    GAMBLING_LOW_THRESHOLD: 0.45,
    GAMBLING_HIGH_THRESHOLD: 0.75,
    SUPPRESSION_MULTIPLIERS: {
      educational: 0.2,
      anime: 0.25,
      gaming: 0.55,
      cardGame: 0.5,
      artistic: 0.65,
      socialPreview: 0.65,
      streaming: 0.7
    }
  };
  var VISUAL_CATEGORIES = {
    SAFE: "SAFE",
    ADULT_LOW: "ADULT_LOW",
    ADULT_HIGH: "ADULT_HIGH",
    GAMBLING_LOW: "GAMBLING_LOW",
    GAMBLING_HIGH: "GAMBLING_HIGH",
    MIXED_SUSPICIOUS: "MIXED_SUSPICIOUS",
    DRAWING_DOMINANT: "DRAWING_DOMINANT",
    EDUCATIONAL_SUPPRESSED: "EDUCATIONAL_SUPPRESSED"
  };
  function createEmptyVisualAnalysis() {
    return {
      score: 0,
      weightedScore: 0,
      adultProbability: 0,
      gamblingProbability: 0,
      confidence: "none",
      signalCount: 0,
      labels: [],
      matchedImages: [],
      visualCategory: VISUAL_CATEGORIES.SAFE,
      categoryScores: { adult: 0, gambling: 0, suspicious: 0 },
      suppressionApplied: null,
      suppressionReasons: [],
      inferenceMs: 0,
      phase: "nsfwjs_v2_tfjs_gambling_v3"
    };
  }
  function isTrustedGamblingResult(result) {
    return result?.gamblingModelStatus === "tfjs_model";
  }
  function getVisualCategory({
    adultProb,
    gamblingProb,
    trustedGambling,
    nsfwLabels = [],
    educationalSuppressed = false
  }) {
    if (educationalSuppressed) return VISUAL_CATEGORIES.EDUCATIONAL_SUPPRESSED;
    if (nsfwLabels.includes("drawing_dominant")) return VISUAL_CATEGORIES.DRAWING_DOMINANT;
    const highAdult = adultProb >= VISUAL_FUSION_DEFAULTS.ADULT_HIGH_THRESHOLD;
    const lowAdult = adultProb >= VISUAL_FUSION_DEFAULTS.ADULT_LOW_THRESHOLD;
    const highGambling = trustedGambling && gamblingProb >= VISUAL_FUSION_DEFAULTS.GAMBLING_HIGH_THRESHOLD;
    const lowGambling = trustedGambling && gamblingProb >= VISUAL_FUSION_DEFAULTS.GAMBLING_LOW_THRESHOLD;
    if ((highAdult || lowAdult) && (highGambling || lowGambling)) {
      return VISUAL_CATEGORIES.MIXED_SUSPICIOUS;
    }
    if (highAdult) return VISUAL_CATEGORIES.ADULT_HIGH;
    if (lowAdult) return VISUAL_CATEGORIES.ADULT_LOW;
    if (highGambling) return VISUAL_CATEGORIES.GAMBLING_HIGH;
    if (lowGambling) return VISUAL_CATEGORIES.GAMBLING_LOW;
    return VISUAL_CATEGORIES.SAFE;
  }
  function getSuppressionHints(context = {}) {
    const text = [
      context.pageText,
      context.pageTitle,
      ...context.contentAnalysis?.matchedKeywords || [],
      ...context.contentAnalysis?.matchedPhrases || []
    ].join(" ").toLowerCase();
    const hasAny = (terms) => terms.some((term) => text.includes(term));
    return {
      educational: Boolean(context.educationalHit) || hasAny(["education", "research", "wikipedia", "medical", "definition", "study", "health", "news"]),
      anime: Boolean(context.animeGuard) || hasAny(["anime", "manga", "hentai drawing", "comic", "illustration", "webtoon"]),
      gaming: hasAny(["game", "gaming", "esports", "stream", "tournament", "leaderboard", "walkthrough", "speedrun"]),
      cards: hasAny(["card game", "playing cards", "solitaire", "board game", "poker tutorial", "texas hold'em rules"]),
      artistic: hasAny(["art", "artistic", "museum", "gallery", "figure drawing", "life drawing"]),
      memes: hasAny(["meme", "memes", "social preview", "share preview", "thumbnail"]),
      streaming: hasAny(["streaming", "streamer", "clip", "highlight", "watch party"])
    };
  }
  function buildVisualAnalysisFromImageResults(imageResults = [], context = {}) {
    const analysis = createEmptyVisualAnalysis();
    if (!Array.isArray(imageResults) || imageResults.length === 0) {
      return analysis;
    }
    let maxAdultComponent = 0;
    let maxGamblingComponent = 0;
    let maxAdultProb = 0;
    let maxGamblingProb = 0;
    let maxConfidence = 0;
    let explicitImageCount = 0;
    for (const result of imageResults) {
      if (result?.error) continue;
      const adultProb = Number(result.adultProbability) || 0;
      const gamblingProb = Number(result.gamblingProbability) || 0;
      const trustedGambling = isTrustedGamblingResult(result);
      const adultComponent = Math.floor(adultProb * VISUAL_FUSION_DEFAULTS.ADULT_PROB_CAP);
      const gamblingComponent = trustedGambling ? Math.floor(gamblingProb * VISUAL_FUSION_DEFAULTS.GAMBLING_PROB_CAP) : 0;
      const imageRaw = Math.min(
        VISUAL_FUSION_DEFAULTS.COMBINED_RAW_CAP,
        Math.max(adultComponent, gamblingComponent)
      );
      const imageCategory = getVisualCategory({
        adultProb,
        gamblingProb,
        trustedGambling,
        nsfwLabels: result.nsfwLabels || result.labels || []
      });
      const imageConfidence = Number(result.confidence) || 0;
      const weightedVisualScore = Math.floor(
        imageRaw * (imageConfidence >= 0.75 ? 1 : imageConfidence >= 0.45 ? 0.7 : 0.5)
      );
      maxAdultComponent = Math.max(maxAdultComponent, adultComponent);
      maxGamblingComponent = Math.max(maxGamblingComponent, gamblingComponent);
      maxAdultProb = Math.max(maxAdultProb, adultProb);
      maxGamblingProb = Math.max(maxGamblingProb, trustedGambling ? gamblingProb : 0);
      maxConfidence = Math.max(maxConfidence, imageConfidence);
      if (imageRaw > 0) {
        analysis.signalCount += 1;
      }
      if (adultProb >= VISUAL_FUSION_DEFAULTS.EXPLICIT_VISUAL_THRESHOLD || trustedGambling && gamblingProb >= VISUAL_FUSION_DEFAULTS.EXPLICIT_VISUAL_THRESHOLD) {
        explicitImageCount += 1;
      }
      analysis.matchedImages.push({
        imageId: result.cacheKey || result.src,
        src: result.src,
        adultProbability: adultProb,
        gamblingProbability: trustedGambling ? gamblingProb : 0,
        gamblingConfidence: Number(result.gamblingConfidence) || 0,
        confidence: imageConfidence,
        nsfwLabels: Array.isArray(result.nsfwLabels) ? result.nsfwLabels : [],
        gamblingLabels: Array.isArray(result.gamblingLabels) ? result.gamblingLabels : [],
        labels: Array.isArray(result.labels) ? result.labels : [],
        visualCategory: imageCategory,
        suppressionApplied: null,
        weightedVisualScore,
        gamblingModelStatus: result.gamblingModelStatus || "unknown",
        inferenceMs: result.inferenceMs || 0
      });
      for (const label of result.labels || []) {
        if (!analysis.labels.includes(label)) {
          analysis.labels.push(label);
        }
      }
      analysis.inferenceMs += result.inferenceMs || 0;
    }
    analysis.adultProbability = maxAdultProb;
    analysis.gamblingProbability = maxGamblingProb;
    analysis.score = Math.min(
      VISUAL_FUSION_DEFAULTS.COMBINED_RAW_CAP,
      Math.max(maxAdultComponent, maxGamblingComponent)
    );
    analysis.categoryScores.adult = Math.floor(maxAdultProb * 40);
    analysis.categoryScores.gambling = Math.floor(maxGamblingProb * 35);
    analysis.explicitImageCount = explicitImageCount;
    analysis.visualCategory = getVisualCategory({
      adultProb: maxAdultProb,
      gamblingProb: maxGamblingProb,
      trustedGambling: maxGamblingProb > 0,
      nsfwLabels: analysis.labels
    });
    if (analysis.score >= 50 && maxConfidence >= 0.6) {
      analysis.confidence = "high";
    } else if (analysis.score >= 25 && maxConfidence >= 0.4) {
      analysis.confidence = "medium";
    } else if (analysis.score > 0) {
      analysis.confidence = "low";
    }
    return applyVisualSuppression(analysis, context);
  }
  function applyVisualSuppression(visualAnalysis, context = {}) {
    const analysis = {
      ...visualAnalysis,
      categoryScores: { ...visualAnalysis.categoryScores },
      matchedImages: [...visualAnalysis.matchedImages],
      labels: [...visualAnalysis.labels]
    };
    const {
      urlAnalysis = { score: 0 },
      densityAnalysis = { score: 0 },
      contentAnalysis = { score: 0 },
      educationalHit = false,
      animeGuard = false
    } = context;
    const hints = getSuppressionHints({ ...context, educationalHit, animeGuard });
    const reasons = [];
    if (hints.educational) {
      analysis.score = Math.floor(analysis.score * VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.educational);
      analysis.categoryScores.adult = Math.floor(analysis.categoryScores.adult * 0.25);
      analysis.categoryScores.gambling = Math.floor(analysis.categoryScores.gambling * 0.25);
      analysis.suppressionApplied = "educational";
      analysis.visualCategory = VISUAL_CATEGORIES.EDUCATIONAL_SUPPRESSED;
      analysis.confidence = "low";
      reasons.push("educational_context");
    } else if (hints.anime) {
      analysis.score = Math.min(analysis.score, 15);
      analysis.categoryScores.adult = Math.floor(analysis.categoryScores.adult * VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.anime);
      analysis.suppressionApplied = "anime_guard";
      analysis.visualCategory = VISUAL_CATEGORIES.DRAWING_DOMINANT;
      analysis.confidence = analysis.confidence === "high" ? "medium" : analysis.confidence;
      reasons.push("anime_or_drawing_context");
    } else if (hints.gaming || hints.cards) {
      analysis.score = Math.floor(analysis.score * (hints.gaming ? VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.gaming : VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.cardGame));
      analysis.categoryScores.gambling = Math.floor(analysis.categoryScores.gambling * 0.45);
      analysis.suppressionApplied = hints.gaming ? "gaming_esports_context" : "card_game_context";
      analysis.confidence = analysis.confidence === "high" ? "medium" : analysis.confidence;
      reasons.push(analysis.suppressionApplied);
    } else if (hints.artistic || hints.memes || hints.streaming) {
      analysis.score = Math.floor(analysis.score * (hints.streaming ? VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.streaming : VISUAL_FUSION_DEFAULTS.SUPPRESSION_MULTIPLIERS.artistic));
      analysis.categoryScores.adult = Math.floor(analysis.categoryScores.adult * 0.55);
      analysis.suppressionApplied = hints.artistic ? "artistic_context" : hints.streaming ? "streaming_thumbnail_context" : "social_preview_context";
      analysis.confidence = analysis.confidence === "high" ? "medium" : analysis.confidence;
      reasons.push(analysis.suppressionApplied);
    }
    if (analysis.score <= VISUAL_FUSION_DEFAULTS.ISOLATED_VISUAL_RAW_MAX && analysis.signalCount <= 1 && densityAnalysis.score === 0 && urlAnalysis.score < 20 && contentAnalysis.score < 30) {
      analysis.score = 0;
      analysis.suppressionApplied = analysis.suppressionApplied || "isolated_weak_visual";
      analysis.visualCategory = VISUAL_CATEGORIES.SAFE;
      reasons.push("isolated_weak_visual");
    }
    analysis.suppressionReasons = [...new Set(reasons)];
    analysis.matchedImages = analysis.matchedImages.map((item) => ({
      ...item,
      suppressionApplied: analysis.suppressionApplied
    }));
    return analysis;
  }
  function fuseVisualThreat({
    urlAnalysis,
    densityAnalysis,
    contentAnalysis,
    ocrAnalysis,
    visualAnalysis
  }) {
    let visualWeight = 0.5;
    if (visualAnalysis.confidence === "medium") visualWeight = 0.7;
    if (visualAnalysis.confidence === "high") visualWeight = 1;
    let weightedVisualScore = Math.floor((visualAnalysis.score || 0) * visualWeight);
    weightedVisualScore = Math.min(VISUAL_FUSION_DEFAULTS.MAX_WEIGHTED_VISUAL, weightedVisualScore);
    let visualCorrelation = 0;
    const adultVisual = (visualAnalysis.adultProbability || 0) >= VISUAL_FUSION_DEFAULTS.ADULT_LOW_THRESHOLD;
    const gamblingVisual = (visualAnalysis.gamblingProbability || 0) >= VISUAL_FUSION_DEFAULTS.GAMBLING_LOW_THRESHOLD;
    const urlAdult = (urlAnalysis.categoryScores?.adult || 0) >= 25;
    const urlGambling = (urlAnalysis.categoryScores?.gambling || 0) >= 25;
    const contentAdult = (contentAnalysis.categoryScores?.adult || 0) >= 25;
    const contentGambling = (contentAnalysis.categoryScores?.gambling || 0) >= 25;
    const ocrAdult = (ocrAnalysis?.categoryScores?.adult || 0) >= 20;
    const ocrGambling = (ocrAnalysis?.categoryScores?.gambling || 0) >= 20;
    if ((visualAnalysis.score || 0) >= 30 && (urlAnalysis.score || 0) >= 40) {
      visualCorrelation += 20;
    }
    if ((visualAnalysis.score || 0) >= 30 && (densityAnalysis.score || 0) >= 25) {
      visualCorrelation += 15;
    }
    if ((visualAnalysis.score || 0) >= 30 && (contentAnalysis.score || 0) >= 40) {
      visualCorrelation += 15;
    }
    if ((visualAnalysis.score || 0) >= 30 && (ocrAnalysis?.score || 0) >= 40) {
      visualCorrelation += 15;
    }
    if (adultVisual && (urlAdult || contentAdult || ocrAdult)) {
      visualCorrelation += 10;
    }
    if (gamblingVisual && (urlGambling || contentGambling || ocrGambling)) {
      visualCorrelation += 10;
    }
    if (visualAnalysis.labels?.includes("drawing_dominant") && (contentAnalysis.matchedKeywords || []).some((item) => /anime|manga|comic/i.test(item))) {
      visualCorrelation = Math.max(0, visualCorrelation - 10);
    }
    visualCorrelation = Math.min(VISUAL_FUSION_DEFAULTS.MAX_VISUAL_CORRELATION, visualCorrelation);
    const otherModulesMax = Math.max(
      urlAnalysis.score || 0,
      densityAnalysis.score || 0,
      contentAnalysis.score || 0,
      ocrAnalysis?.score || 0
    );
    if (weightedVisualScore > 0 && otherModulesMax < 40 && (visualAnalysis.explicitImageCount || 0) < 2 && visualAnalysis.confidence !== "high") {
      const visualOnlyPath = weightedVisualScore + visualCorrelation;
      if (visualOnlyPath > VISUAL_FUSION_DEFAULTS.MAX_SOLO_VISUAL_PATH) {
        const allowedVisual = Math.max(
          0,
          VISUAL_FUSION_DEFAULTS.MAX_SOLO_VISUAL_PATH - visualCorrelation
        );
        weightedVisualScore = Math.min(weightedVisualScore, allowedVisual);
      }
    }
    return {
      weightedVisualScore,
      visualCorrelation,
      visualWeight
    };
  }

  // content.js
  var CONFIG = {
    BLOCK_THRESHOLD: 100,
    ENABLE_LOGGING: true,
    ENABLE_EVALUATION_MODE: true,
    ENABLE_METADATA_SCAN: true,
    ENABLE_DENSITY_ANALYSIS: true,
    ENABLE_DOM_MONITORING: true,
    ENABLE_URL_ANALYSIS: true,
    EDUCATIONAL_REDUCTION: 40,
    DENSITY_HIGH: 15,
    DENSITY_MEDIUM: 8,
    DENSITY_LOW: 4,
    SCORE_CAP: 250
  };
  var EVALUATION_CONFIG = {
    ENABLED: CONFIG.ENABLE_EVALUATION_MODE,
    MAX_STORED_SUMMARIES: 50,
    LOG_SUMMARY: true,
    MEMORY_BUNDLE_ESTIMATE_MB: {
      content: 0.12,
      offscreen: 41,
      visualRuntime: "50-80"
    }
  };
  var OCR_CONFIG = {
    ENABLED: true,
    MIN_IMAGE_SIZE: 150,
    MAX_IMAGES_PER_PAGE: 3,
    OCR_TIMEOUT_MS: 5e3,
    CACHE_TTL_MS: 18e5,
    LOG_OCR_RESULTS: false
  };
  var ocrCache = /* @__PURE__ */ new Map();
  function cleanupOCRCache() {
    const now = Date.now();
    let removed = 0;
    for (const [key, value] of ocrCache.entries()) {
      if (now - value.timestamp > OCR_CONFIG.CACHE_TTL_MS) {
        ocrCache.delete(key);
        removed++;
      }
    }
    if (removed > 0) {
      log(`OCR Cache Cleanup: removed ${removed} expired entries`);
    }
  }
  var ocrInProgress = false;
  var VISUAL_CONFIG = {
    ENABLED: true,
    DEBUG: false,
    MAX_IMAGES: 2,
    MIN_IMAGE_SIZE: 150,
    LARGE_IMAGE_SIZE: 300,
    COOLDOWN_MS: 3e4,
    PAGE_TIMEOUT_MS: 2e4,
    PER_IMAGE_TIMEOUT_MS: 500,
    INFERENCE_SIZE: 224,
    MAX_DECODE_EDGE: 512,
    CACHE_TTL_MS: 18e5,
    TEXT_GATE_SCORE: 25
  };
  var visualCache = /* @__PURE__ */ new Map();
  var visualQueueChain = Promise.resolve();
  var visualInProgress = false;
  var lastVisualScanAt = 0;
  var visualRequestCounter = 0;
  function createEvaluationSummary() {
    return {
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      url: location.href,
      hostname: location.hostname,
      timings: {
        totalScanMs: 0,
        ocrMs: 0,
        visualQueueMs: 0
      },
      candidates: {
        ocr: 0,
        visual: 0,
        visualEncoded: 0
      },
      visual: {
        category: "SAFE",
        confidence: "none",
        suppression: null,
        suppressionReasons: [],
        adultProbability: 0,
        gamblingProbability: 0,
        imagesAnalyzed: 0,
        labels: []
      },
      scoring: {
        riskScore: 0,
        threatLevel: "Low",
        threatCategory: "Suspicious Domain",
        riskBreakdown: {}
      },
      memoryEstimateMb: EVALUATION_CONFIG.MEMORY_BUNDLE_ESTIMATE_MB
    };
  }
  function logEvaluationSummary(summary) {
    if (!EVALUATION_CONFIG.ENABLED || !summary) return;
    if (EVALUATION_CONFIG.LOG_SUMMARY) {
      console.info("[AegisWeb:Evaluation]", summary);
    }
    try {
      chrome.storage.local.get("evaluationSummaries", (result) => {
        const items = Array.isArray(result.evaluationSummaries) ? result.evaluationSummaries : [];
        items.unshift(summary);
        if (items.length > EVALUATION_CONFIG.MAX_STORED_SUMMARIES) {
          items.length = EVALUATION_CONFIG.MAX_STORED_SUMMARIES;
        }
        chrome.storage.local.set({ evaluationSummaries: items });
      });
    } catch (err) {
      log(`Evaluation summary storage skipped: ${err?.message || err}`);
    }
  }
  function visualLog(message, data) {
    if (!VISUAL_CONFIG.DEBUG) return;
    if (data !== void 0) {
      log(`Visual: ${message} ${JSON.stringify(data)}`);
    } else {
      log(`Visual: ${message}`);
    }
  }
  function cleanupVisualCache() {
    const now = Date.now();
    let removed = 0;
    for (const [key, value] of visualCache.entries()) {
      if (now - value.timestamp > VISUAL_CONFIG.CACHE_TTL_MS) {
        visualCache.delete(key);
        removed++;
      }
    }
    if (removed > 0) {
      visualLog(`Cache cleanup removed ${removed} entries`);
    }
  }
  function isImageInViewport(rect) {
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    return rect.bottom > 0 && rect.right > 0 && rect.top < viewportHeight && rect.left < viewportWidth;
  }
  function getCandidateVisualImages(options = {}) {
    const includeCached = options.includeCached === true;
    const allImages = document.querySelectorAll("img");
    const candidates = [];
    allImages.forEach((img) => {
      if (!img || !img.src) return;
      const src = img.src.toLowerCase();
      if (src === "" || src.startsWith("data:image/svg") || src.endsWith(".svg")) return;
      const style = window.getComputedStyle(img);
      if (style.display === "none" || style.visibility === "hidden") return;
      const rect = img.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (!isImageInViewport(rect)) return;
      const nw = img.naturalWidth || rect.width;
      const nh = img.naturalHeight || rect.height;
      if (nw === 0 || nh === 0) return;
      if (nw < VISUAL_CONFIG.MIN_IMAGE_SIZE || nh < VISUAL_CONFIG.MIN_IMAGE_SIZE) return;
      if (img.getAttribute("role") === "presentation") return;
      if (img.getAttribute("aria-hidden") === "true") return;
      const cls = (img.className || "").toLowerCase();
      const id = (img.id || "").toLowerCase();
      const alt = (img.alt || "").toLowerCase();
      if (cls.includes("icon") || id.includes("icon") || cls.includes("logo") || id.includes("logo") || cls.includes("avatar") || id.includes("avatar") || cls.includes("emoji") || id.includes("emoji") || cls.includes("sprite") || id.includes("sprite") || cls.includes("thumb") || id.includes("thumb") || alt === "icon" || alt === "logo" || alt === "avatar" || alt === "emoji" || alt === "spacer" || alt === "thumbnail") return;
      const cacheKey = src.split("?")[0];
      if (!includeCached && visualCache.has(cacheKey)) return;
      candidates.push({
        element: img,
        src: img.src,
        cacheKey,
        width: nw,
        height: nh,
        area: nw * nh,
        inViewport: true
      });
    });
    candidates.sort((a, b) => b.area - a.area);
    const limited = candidates.slice(0, VISUAL_CONFIG.MAX_IMAGES);
    visualLog(`Selected ${limited.length} candidate images (from ${allImages.length} total)`);
    return limited;
  }
  function shouldRunVisual({ urlAnalysis, densityAnalysis, contentAnalysis }) {
    if (!VISUAL_CONFIG.ENABLED) {
      visualLog("Disabled via config");
      return false;
    }
    if (visualInProgress) {
      visualLog("Scan already in progress, skipping");
      return false;
    }
    if (Date.now() - lastVisualScanAt < VISUAL_CONFIG.COOLDOWN_MS) {
      visualLog("Cooldown active, skipping");
      return false;
    }
    const textScore = (urlAnalysis?.score || 0) + (densityAnalysis?.score || 0) + (contentAnalysis?.score || 0);
    const candidates = getCandidateVisualImages({ includeCached: true });
    const hasLargeImage = candidates.some(
      (item) => item.width >= VISUAL_CONFIG.LARGE_IMAGE_SIZE && item.height >= VISUAL_CONFIG.LARGE_IMAGE_SIZE
    );
    if (textScore >= VISUAL_CONFIG.TEXT_GATE_SCORE) {
      visualLog("Gate passed (text score)", { textScore });
      return candidates.length > 0;
    }
    if (hasLargeImage) {
      visualLog("Gate passed (large visible image)");
      return true;
    }
    visualLog("Gate closed", { textScore, candidateCount: candidates.length });
    return false;
  }
  function createVisualRequestId() {
    visualRequestCounter += 1;
    return `visual-${Date.now()}-${visualRequestCounter}`;
  }
  async function encodeCandidateForVisual(candidate) {
    if (candidate.width < VISUAL_CONFIG.MIN_IMAGE_SIZE || candidate.height < VISUAL_CONFIG.MIN_IMAGE_SIZE) {
      return { error: "below_min_size" };
    }
    const encodeStartedAt = performance.now();
    const canvas = document.createElement("canvas");
    canvas.width = VISUAL_CONFIG.INFERENCE_SIZE;
    canvas.height = VISUAL_CONFIG.INFERENCE_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { error: "canvas_unavailable" };
    }
    try {
      ctx.drawImage(
        candidate.element,
        0,
        0,
        VISUAL_CONFIG.INFERENCE_SIZE,
        VISUAL_CONFIG.INFERENCE_SIZE
      );
      const imageDataUrl = canvas.toDataURL("image/jpeg", 0.82);
      return {
        imageDataUrl,
        encodeMs: Math.round(performance.now() - encodeStartedAt)
      };
    } catch (err) {
      return {
        error: "tainted_canvas",
        message: err?.message || String(err)
      };
    }
  }
  async function prepareCandidatesForVisual(candidates) {
    const prepared = [];
    for (const candidate of candidates) {
      const encoded = await encodeCandidateForVisual(candidate);
      if (!encoded?.imageDataUrl) {
        visualLog("Image encode skipped", {
          src: candidate.src,
          error: encoded?.error || "unknown"
        });
        continue;
      }
      prepared.push({
        src: candidate.src,
        cacheKey: candidate.cacheKey,
        width: candidate.width,
        height: candidate.height,
        imageDataUrl: encoded.imageDataUrl,
        encodeMs: encoded.encodeMs
      });
    }
    return prepared;
  }
  function requestVisualAnalysisFromBackground(preparedCandidates, requestId) {
    return new Promise((resolve) => {
      const timeoutId = setTimeout(() => {
        visualLog("Background request timeout", { requestId });
        resolve({
          ok: false,
          requestId,
          error: "Visual analysis timeout",
          imageResults: []
        });
      }, VISUAL_CONFIG.PAGE_TIMEOUT_MS);
      try {
        chrome.runtime.sendMessage(
          {
            action: "VISUAL_ANALYZE",
            requestId,
            candidates: preparedCandidates
          },
          (response) => {
            clearTimeout(timeoutId);
            if (chrome.runtime.lastError) {
              resolve({
                ok: false,
                requestId,
                error: chrome.runtime.lastError.message,
                imageResults: []
              });
              return;
            }
            resolve(response || {
              ok: false,
              requestId,
              error: "Empty visual response",
              imageResults: []
            });
          }
        );
      } catch (err) {
        clearTimeout(timeoutId);
        resolve({
          ok: false,
          requestId,
          error: err?.message || String(err),
          imageResults: []
        });
      }
    });
  }
  function cacheVisualImageResults(imageResults = []) {
    const now = Date.now();
    for (const result of imageResults) {
      const cacheKey = result?.cacheKey || result?.src;
      if (!cacheKey || result?.error) continue;
      visualCache.set(cacheKey, {
        timestamp: now,
        result
      });
    }
  }
  function collectImageResultsFromCache(candidates) {
    const cached = [];
    const missing = [];
    for (const candidate of candidates) {
      const entry = visualCache.get(candidate.cacheKey);
      if (entry && Date.now() - entry.timestamp < VISUAL_CONFIG.CACHE_TTL_MS) {
        cached.push(entry.result);
      } else {
        missing.push(candidate);
      }
    }
    return { cached, missing };
  }
  function detectEducationalHit(pageText) {
    const normalized = normalizeText(pageText || "");
    return DATABASE.educational.some(
      (term) => wordBoundaryRegex(normalizeText(term)).test(normalized)
    );
  }
  function detectAnimeGuard(imageResults = []) {
    return imageResults.some((item) => {
      if ((item.labels || []).includes("drawing_dominant")) {
        return true;
      }
      const drawing = item.nsfwBreakdown?.Drawing || 0;
      return drawing >= 0.45 && (item.adultProbability || 0) < 0.5;
    });
  }
  function buildVisualEvaluation(visualAnalysis = createEmptyVisualAnalysis()) {
    return {
      category: visualAnalysis.visualCategory || "SAFE",
      confidence: visualAnalysis.confidence || "none",
      suppression: visualAnalysis.suppressionApplied || null,
      suppressionReasons: visualAnalysis.suppressionReasons || [],
      adultProbability: visualAnalysis.adultProbability || 0,
      gamblingProbability: visualAnalysis.gamblingProbability || 0,
      imagesAnalyzed: visualAnalysis.matchedImages?.length || 0,
      labels: visualAnalysis.labels || []
    };
  }
  async function runVisualAnalysis(candidates, fusionContext = {}) {
    if (!candidates.length) {
      return createEmptyVisualAnalysis();
    }
    const runJob = async () => {
      const startedAt = performance.now();
      visualInProgress = true;
      lastVisualScanAt = Date.now();
      try {
        cleanupVisualCache();
        const { cached, missing } = collectImageResultsFromCache(candidates);
        let imageResults = [...cached];
        if (missing.length > 0) {
          const requestId = createVisualRequestId();
          visualLog("Queue job started", { requestId, missing: missing.length, cached: cached.length });
          const preparedCandidates = await prepareCandidatesForVisual(missing);
          fusionContext.evaluationSummary = fusionContext.evaluationSummary || null;
          if (fusionContext.evaluationSummary) {
            fusionContext.evaluationSummary.candidates.visualEncoded += preparedCandidates.length;
          }
          if (preparedCandidates.length === 0) {
            visualLog("No encodable images for visual analysis (fail-open)", { requestId });
          }
          const response = preparedCandidates.length > 0 ? await requestVisualAnalysisFromBackground(preparedCandidates, requestId) : {
            ok: true,
            requestId,
            imageResults: [],
            totalMs: 0,
            phase: "encode_skipped"
          };
          if (response?.ok && Array.isArray(response.imageResults)) {
            imageResults = imageResults.concat(response.imageResults);
            if (fusionContext.evaluationSummary && response.metrics) {
              fusionContext.evaluationSummary.visual.offscreenMetrics = response.metrics;
            }
            cacheVisualImageResults(response.imageResults);
            visualLog("Queue job completed", {
              requestId,
              totalMs: response.totalMs,
              resultCount: response.imageResults.length
            });
          } else {
            visualLog("Queue job failed (fail-open)", {
              requestId,
              error: response?.error || "unknown"
            });
          }
        }
        const analysis = buildVisualAnalysisFromImageResults(imageResults, {
          urlAnalysis: fusionContext.urlAnalysis,
          densityAnalysis: fusionContext.densityAnalysis,
          contentAnalysis: fusionContext.contentAnalysis,
          educationalHit: fusionContext.educationalHit,
          animeGuard: detectAnimeGuard(imageResults),
          pageText: fusionContext.pageText,
          pageTitle: fusionContext.pageTitle
        });
        analysis.inferenceMs = Math.round(performance.now() - startedAt);
        analysis.queueMs = analysis.inferenceMs;
        visualLog("Fusion input ready", {
          score: analysis.score,
          confidence: analysis.confidence,
          suppression: analysis.suppressionApplied,
          category: analysis.visualCategory,
          inferenceMs: analysis.inferenceMs
        });
        return analysis;
      } finally {
        visualInProgress = false;
      }
    };
    const queued = visualQueueChain.then(runJob, runJob);
    visualQueueChain = queued.then(
      () => {
      },
      () => {
      }
    );
    return queued;
  }
  function shouldRunOCR() {
    if (!OCR_CONFIG.ENABLED) {
      log("OCR: Disabled via config");
      return false;
    }
    if (ocrInProgress) {
      log("OCR: Scan already in progress, skipping");
      return false;
    }
    const candidates = getCandidateImages();
    if (candidates.length === 0) {
      log("OCR: No viable candidate images found");
      return false;
    }
    log("OCR: Ready to scan");
    return true;
  }
  function getCandidateImages() {
    const allImages = document.querySelectorAll("img");
    const candidates = [];
    allImages.forEach((img) => {
      if (!img || !img.src) return;
      const src = img.src.toLowerCase();
      if (src === "" || src.startsWith("data:image/svg") || src.endsWith(".svg")) return;
      const style = window.getComputedStyle(img);
      if (style.display === "none" || style.visibility === "hidden") return;
      const rect = img.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nw = img.naturalWidth || rect.width;
      const nh = img.naturalHeight || rect.height;
      if (nw === 0 || nh === 0) return;
      if (nw < OCR_CONFIG.MIN_IMAGE_SIZE || nh < OCR_CONFIG.MIN_IMAGE_SIZE) return;
      if (img.getAttribute("role") === "presentation") return;
      if (img.getAttribute("aria-hidden") === "true") return;
      const cls = (img.className || "").toLowerCase();
      const id = (img.id || "").toLowerCase();
      const alt = (img.alt || "").toLowerCase();
      if (cls.includes("icon") || id.includes("icon") || cls.includes("logo") || id.includes("logo") || cls.includes("avatar") || id.includes("avatar") || cls.includes("emoji") || id.includes("emoji") || cls.includes("sprite") || id.includes("sprite") || cls.includes("thumb") || id.includes("thumb") || alt === "icon" || alt === "logo" || alt === "avatar" || alt === "emoji" || alt === "spacer" || alt === "thumbnail") return;
      const cacheKey = src.split("?")[0];
      if (ocrCache.has(cacheKey)) return;
      candidates.push({
        element: img,
        src: img.src,
        cacheKey,
        width: nw,
        height: nh
      });
    });
    candidates.sort((a, b) => b.width * b.height - a.width * a.height);
    const limited = candidates.slice(0, OCR_CONFIG.MAX_IMAGES_PER_PAGE);
    log(`OCR: ${limited.length} candidate images selected (from ${allImages.length} total)`);
    return limited;
  }
  async function scanImageOCR(candidate) {
    const cached = ocrCache.get(candidate.cacheKey);
    if (cached && Date.now() - cached.timestamp < OCR_CONFIG.CACHE_TTL_MS) {
      log(`OCR: Cache hit for ${candidate.src}`);
      return { success: true, text: cached.text };
    }
    log(`OCR: Starting scan for ${candidate.src}`);
    const timeoutMs = OCR_CONFIG.OCR_TIMEOUT_MS;
    const startTime = Date.now();
    try {
      const canvas = document.createElement("canvas");
      canvas.width = candidate.width;
      canvas.height = candidate.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(candidate.element, 0, 0, canvas.width, canvas.height);
      const ocrPromise = import_tesseract.default.recognize(canvas);
      const timeoutPromise = new Promise(
        (_, reject) => setTimeout(() => reject(new Error("OCR timeout")), timeoutMs)
      );
      const result = await Promise.race([ocrPromise, timeoutPromise]);
      const extractedText = result.data.text.trim();
      const duration = Date.now() - startTime;
      log(`OCR: Completed for ${candidate.src} (${duration}ms)`);
      if (OCR_CONFIG.LOG_OCR_RESULTS) {
        const preview = extractedText.slice(0, 100).replace(/\n/g, " ");
        log(`OCR: Extracted preview: "${preview}"`);
      }
      ocrCache.set(candidate.cacheKey, {
        text: extractedText,
        timestamp: Date.now()
      });
      return { success: true, text: extractedText };
    } catch (e) {
      const errorMessage = e?.message || String(e);
      if (errorMessage === "OCR timeout") {
        log(`OCR: Timeout for ${candidate.src}`);
      } else if (errorMessage.includes("tainted canvases")) {
        log("OCR: Cross-origin image blocked by browser security");
      } else {
        log(`OCR: Failure for ${candidate.src}: ${errorMessage}`);
      }
      return { success: false, text: "" };
    }
  }
  var DATABASE = {
    strongAdult: [
      "porn",
      "porno",
      "xxx",
      "pornhub",
      "xnxx",
      "xvideos",
      "redtube",
      "xhamster",
      "youporn",
      "tube8",
      "spankbang",
      "motherless",
      "rule34",
      "hentai",
      "jav",
      "javhd",
      "fapello",
      "adulttube",
      "nsfw18",
      "blowjob",
      "deepthroat",
      "cumshot",
      "creampie",
      "gangbang",
      "bukkake",
      "hardcore",
      "roughsex",
      "facefuck",
      "analporn",
      "oralporn",
      "threesome",
      "orgy",
      "camgirl",
      "camgirls",
      "livecam",
      "webcamsex",
      "privatecams",
      "onlyfans",
      "fansly",
      "milfhunter",
      "stepmom",
      "stepsister",
      "hotmilf",
      "latinaxxx",
      "asianporn",
      "javuncensored",
      "watchporn",
      "freeporn",
      "hdporn",
      "pornvideo",
      "sexvideo",
      "pornstream",
      "pornclips",
      "faphouse",
      "nudogram",
      "escortservice",
      "escortgirls",
      "escortagency"
    ],
    weakAdult: [
      "sex",
      "nude",
      "nudity",
      "erotic",
      "fetish",
      "nsfw",
      "seductive",
      "lingerie",
      "sensual",
      "dating",
      "hookup",
      "flirt",
      "intimate",
      "kiss",
      "romance",
      "adult",
      "mature",
      "uncensored",
      "hot girls",
      "hot women",
      "bdsm",
      "cosplay",
      "massage",
      "live chat",
      "video chat",
      "escort"
    ],
    strongGambling: [
      "casino",
      "onlinecasino",
      "sportsbook",
      "betting",
      "slotmachine",
      "jackpot",
      "roulette",
      "blackjack",
      "baccarat",
      "pokerroom",
      "livecasino",
      "slotgames",
      "betnow",
      "bet365",
      "1xbet",
      "mega888",
      "918kiss",
      "kiss918",
      "megawin",
      "winbig",
      "highroller",
      "vipcasino",
      "realmoneycasino",
      "crypto casino",
      "gamblingsite",
      "bookmaker",
      "wager",
      "parlay",
      "oddsboost",
      "spinwin",
      "casinoapp"
    ],
    weakGambling: [
      "bonus",
      "deposit",
      "welcome bonus",
      "free spins",
      "jackpot",
      "odds",
      "bet",
      "betting tips",
      "prediction",
      "sports picks",
      "win money",
      "real money",
      "withdraw",
      "cashout",
      "promotion",
      "reward",
      "claim bonus",
      "multibet",
      "live odds",
      "prize"
    ],
    suspiciousPhrases: [
      "claim bonus now",
      "free spins",
      "live dealer",
      "instant payout",
      "real money betting",
      "welcome bonus",
      "deposit bonus",
      "no deposit bonus",
      "cashback bonus",
      "vip rewards",
      "bet now",
      "play now",
      "daily cashback",
      "withdraw instantly",
      "sports betting",
      "jackpot winner",
      "high roller",
      "crypto betting",
      "live casino",
      "spin and win",
      "watch now",
      "live cam",
      "adult content",
      "explicit content",
      "uncensored",
      "hd porn",
      "hot girls",
      "webcam girls",
      "private show",
      "sex chat",
      "dating nearby",
      "casual hookups",
      "meet singles",
      "premium adult",
      "age restricted",
      "live sexy video",
      "sexvideo streaming",
      "sexvideo collection",
      "sexvideo download",
      "amateur sexy video",
      "watch full video",
      "premium access",
      "unlock now",
      "start chatting",
      "nearby singles",
      "live models",
      "cam models",
      "exclusive content",
      "live cam show",
      "private live chat",
      "premium videos",
      "hot live cams",
      "uncensored videos",
      "adult streaming",
      "exclusive access",
      "watch unlimited",
      "live webcam",
      "private session",
      "nude chat",
      "live sex",
      "related sexy video",
      "escort"
    ],
    strongIntent: [
      "play now",
      "bet now",
      "join now",
      "deposit now",
      "claim bonus",
      "unlock now"
    ],
    educational: [
      "definition",
      "meaning",
      "what is",
      "research",
      "study",
      "medical",
      "article",
      "guide",
      "introduction",
      "health",
      "education",
      "wikipedia"
    ],
    safeDomains: [
      "google.com",
      "bing.com",
      "yahoo.com",
      "wikipedia.org",
      "britannica.com",
      "dictionary.com",
      "reddit.com",
      "openai.com",
      "chatgpt.com",
      "github.com",
      "microsoft.com"
    ],
    trustedDomains: [
      "theconversation.com",
      "wikipedia.org",
      "reddit.com",
      "quora.com",
      "bbc.com",
      "cnn.com",
      "nytimes.com",
      "medium.com"
    ],
    suspiciousTLDs: [".xxx", ".sex", ".porn"]
  };
  var HOSTNAME_PATTERNS = [
    // Adult Site
    { term: "missav", score: 40, category: "adult" },
    { term: "pornhub", score: 40, category: "adult" },
    { term: "xnxx", score: 40, category: "adult" },
    { term: "xvideos", score: 40, category: "adult" },
    { term: "redtube", score: 40, category: "adult" },
    { term: "xhamster", score: 40, category: "adult" },
    { term: "spankbang", score: 40, category: "adult" },
    { term: "youporn", score: 40, category: "adult" },
    { term: "rule34", score: 35, category: "adult" },
    { term: "porn", score: 30, category: "adult" },
    { term: "xxx", score: 30, category: "adult" },
    { term: "hentai", score: 25, category: "adult" },
    { term: "milf", score: 25, category: "adult" },
    { term: "camgirl", score: 25, category: "adult" },
    { term: "onlyfans", score: 25, category: "adult" },
    { term: "escort", score: 25, category: "adult" },
    { term: "sexvideo", score: 25, category: "adult" },
    { term: "sexvid", score: 40, category: "adult" },
    { term: "sex", score: 5, category: "adult" },
    { term: "jav", score: 35, category: "adult" },
    { term: "javhd", score: 35, category: "adult" },
    { term: "supjav", score: 35, category: "adult" },
    { term: "njav", score: 35, category: "adult" },
    { term: "jable", score: 35, category: "adult" },
    { term: "fap", score: 30, category: "adult" },
    { term: "faphouse", score: 35, category: "adult" },
    { term: "fapello", score: 35, category: "adult" },
    { term: "nsfw", score: 30, category: "adult" },
    { term: "camwhores", score: 40, category: "adult" },
    { term: "chaturbate", score: 40, category: "adult" },
    { term: "stripchat", score: 40, category: "adult" },
    { term: "camsoda", score: 40, category: "adult" },
    { term: "brazzers", score: 40, category: "adult" },
    { term: "bangbros", score: 40, category: "adult" },
    { term: "realitykings", score: 40, category: "adult" },
    { term: "xnx", score: 30, category: "adult" },
    { term: "hclips", score: 35, category: "adult" },
    { term: "deepthroat", score: 35, category: "adult" },
    { term: "cumshot", score: 35, category: "adult" },
    { term: "creampie", score: 35, category: "adult" },
    { term: "blowjob", score: 30, category: "adult" },
    { term: "gangbang", score: 35, category: "adult" },
    { term: "webcamsex", score: 40, category: "adult" },
    { term: "privatecams", score: 40, category: "adult" },
    //Gambling Site
    { term: "bet365", score: 40, category: "gambling" },
    { term: "1xbet", score: 40, category: "gambling" },
    { term: "mega888", score: 40, category: "gambling" },
    { term: "918kiss", score: 40, category: "gambling" },
    { term: "kiss918", score: 40, category: "gambling" },
    { term: "casino", score: 30, category: "gambling" },
    { term: "sportsbook", score: 30, category: "gambling" },
    { term: "betting", score: 25, category: "gambling" },
    { term: "slotmachine", score: 25, category: "gambling" },
    { term: "slot", score: 20, category: "gambling" },
    { term: "jackpot", score: 20, category: "gambling" },
    { term: "roulette", score: 20, category: "gambling" },
    { term: "blackjack", score: 20, category: "gambling" },
    { term: "4d", score: 15, category: "gambling" },
    { term: "lotto", score: 15, category: "gambling" },
    { term: "lottery", score: 15, category: "gambling" },
    { term: "bet", score: 10, category: "gambling" },
    { term: "win", score: 5, category: "gambling" },
    { term: "playcasino", score: 35, category: "gambling" },
    { term: "onlinecasino", score: 35, category: "gambling" },
    { term: "sportsbet", score: 35, category: "gambling" },
    { term: "betway", score: 40, category: "gambling" },
    { term: "stake", score: 35, category: "gambling" },
    { term: "stakecasino", score: 40, category: "gambling" },
    { term: "w88", score: 40, category: "gambling" },
    { term: "fun88", score: 40, category: "gambling" },
    { term: "188bet", score: 40, category: "gambling" },
    { term: "slot88", score: 40, category: "gambling" },
    { term: "slot88vip", score: 40, category: "gambling" },
    { term: "poker", score: 25, category: "gambling" },
    { term: "pokerdom", score: 35, category: "gambling" },
    { term: "bookmaker", score: 30, category: "gambling" },
    { term: "sportsbetting", score: 35, category: "gambling" },
    { term: "megaslot", score: 35, category: "gambling" },
    { term: "slotgame", score: 30, category: "gambling" },
    { term: "livecasino", score: 40, category: "gambling" },
    { term: "realmoney", score: 35, category: "gambling" }
  ];
  var POLICY_STORAGE_KEYS = ["blacklist", "whitelist", "blacklistRevision"];
  var policyStorageListenerAttached = false;
  var policyRescanTimeout = null;
  var emptyPolicySyncRequested = false;
  var activePageContext = null;
  var domObserver = null;
  var domScanTimeout = null;
  var initialScanTimeout = null;
  var pageScanInProgress = false;
  function resolveWhitelist(blacklist, topLevelWhitelist) {
    return normalizeList([
      ...Array.isArray(topLevelWhitelist) ? topLevelWhitelist : [],
      ...Array.isArray(blacklist?.whitelist) ? blacklist.whitelist : []
    ]);
  }
  function isPlainObject(value) {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
  }
  function sanitizePolicyList(items = []) {
    return normalizeList(items).map((item) => item.slice(0, 120));
  }
  function sanitizePolicyData(blacklist, whitelist, revision) {
    if (!isPlainObject(blacklist)) {
      return { valid: false, blacklist: { brands: [], keywords: [], suggestedKeywords: [], rejectedKeywords: [], wordFrequency: {}, whitelist: [], reviewQueue: [] }, whitelist: sanitizePolicyList(whitelist), revision: Number(revision) || 0 };
    }
    return {
      valid: true,
      blacklist: {
        brands: sanitizePolicyList(blacklist.brands),
        keywords: sanitizePolicyList(blacklist.keywords),
        suggestedKeywords: sanitizePolicyList(blacklist.suggestedKeywords),
        rejectedKeywords: sanitizePolicyList(blacklist.rejectedKeywords),
        wordFrequency: isPlainObject(blacklist.wordFrequency) ? blacklist.wordFrequency : {},
        whitelist: sanitizePolicyList(blacklist.whitelist),
        reviewQueue: Array.isArray(blacklist.reviewQueue) ? blacklist.reviewQueue.slice(0, 200) : []
      },
      whitelist: sanitizePolicyList(whitelist),
      revision: Number(revision) || 0
    };
  }
  function hasPolicyData(blacklist, whitelist) {
    return normalizeList(blacklist?.brands).length > 0 || normalizeList(blacklist?.keywords).length > 0 || resolveWhitelist(blacklist, whitelist).length > 0;
  }
  function requestBackgroundSync() {
    try {
      chrome.runtime.sendMessage({ action: "SYNC_BLACKLIST" }, () => {
        if (chrome.runtime.lastError) {
          log(`Background sync request failed: ${chrome.runtime.lastError.message}`);
        }
      });
    } catch (err) {
      log(`Background sync request failed: ${err?.message || err}`);
    }
  }
  function attachPolicyStorageListener() {
    if (policyStorageListenerAttached) return;
    policyStorageListenerAttached = true;
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      const policyChanged = POLICY_STORAGE_KEYS.some((key) => changes[key]);
      if (!policyChanged) return;
      handlePolicyListsUpdated(changes);
    });
  }
  function handlePolicyListsUpdated(changes) {
    if (pageAlreadyBlocked) return;
    chrome.storage.local.get("protectionEnabled", (result) => {
      if (result.protectionEnabled === false) return;
      const revision = changes.blacklistRevision?.newValue;
      log(`Policy lists updated (revision: ${revision ?? "unknown"}), scheduling rescan`);
      clearTimeout(policyRescanTimeout);
      policyRescanTimeout = setTimeout(() => {
        runFilter();
      }, 300);
    });
  }
  function bootstrapFilter() {
    chrome.storage.local.get("protectionEnabled", (result) => {
      const enabled = result.protectionEnabled ?? true;
      if (!enabled) {
        log("Filter is OFF");
        return;
      }
      log("Filter is ON");
      attachPolicyStorageListener();
      runFilter();
    });
  }
  bootstrapFilter();
  function runFilter() {
    chrome.storage.local.get(["blacklist", "whitelist", "blacklistRevision"], (result) => {
      const policy = sanitizePolicyData(result.blacklist, result.whitelist, result.blacklistRevision);
      const blacklist = policy.blacklist;
      const whitelist = resolveWhitelist(blacklist, policy.whitelist);
      const brands = normalizeList(blacklist.brands);
      const storageKeywords = normalizeList(blacklist.keywords);
      const listRevision = policy.revision;
      if (!policy.valid && !emptyPolicySyncRequested) {
        emptyPolicySyncRequested = true;
        log("Invalid local policy cache detected, requesting background sync");
        requestBackgroundSync();
      }
      if (!hasPolicyData(blacklist, policy.whitelist) && !emptyPolicySyncRequested) {
        emptyPolicySyncRequested = true;
        log("Policy cache empty, requesting background sync");
        requestBackgroundSync();
      }
      const context = buildPageContext(brands, storageKeywords);
      context.listRevision = listRevision;
      activePageContext = context;
      if (isSafeDomain(context.hostname)) {
        log("Safe domain allowlisted");
        return;
      }
      if (whitelist.some((domain) => context.hostname === domain || context.hostname.endsWith(`.${domain}`))) {
        log("Whitelisted domain, skipping scan");
        return;
      }
      if (DATABASE.suspiciousTLDs.some((tld) => context.hostname.endsWith(tld))) {
        const threat = buildThreatReport({
          urlAnalysis: {
            score: CONFIG.BLOCK_THRESHOLD,
            flags: ["Suspicious TLD"],
            categoryScores: { adult: 40, gambling: 0, suspicious: 60 }
          },
          densityAnalysis: { score: 0, density: 0, level: "None" },
          contentAnalysis: { score: 0, matchedPhrases: [], matchedKeywords: [], categoryScores: { adult: 0, gambling: 0, suspicious: 0 } }
        });
        blockPage({
          hostname: context.hostname,
          pageText: document.body ? document.body.innerText : "",
          matchedPhrases: [],
          matchedKeywords: [],
          urlRiskScore: CONFIG.BLOCK_THRESHOLD,
          urlFlags: ["Suspicious TLD"],
          keywordDensity: 0,
          ...threat
        });
        return;
      }
      startScanning(context);
    });
  }
  function normalizeText(text) {
    return String(text || "").toLowerCase().replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t").replace(/8/g, "b").replace(/[.\-_~,]/g, "").replace(/\s+/g, " ").replace(/(.)\1{2,}/g, "$1").normalize("NFKD").replace(/[^\x00-\x7F]/g, "").trim();
  }
  function normalizeForHost(text) {
    return normalizeText(text).replace(/\s+/g, "");
  }
  function normalizeList(items) {
    return Array.isArray(items) ? items.filter(Boolean).map((item) => String(item).toLowerCase()) : [];
  }
  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function wordBoundaryRegex(keyword) {
    return new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "gi");
  }
  function getHostnameSegments(hostname) {
    return hostname.split(".").filter(Boolean);
  }
  function isShortGenericTerm(term) {
    return ["sex", "cam", "live", "win", "bet"].includes(term);
  }
  function buildPageContext(brands, storageKeywords) {
    const hostname = (window.location.hostname || "local-test-page").toLowerCase();
    const normalizedHost = normalizeForHost(hostname);
    const hostnameSegments = getHostnameSegments(hostname);
    return {
      hostname,
      normalizedHost,
      hostnameSegments,
      brands,
      storageKeywords
    };
  }
  function analyzeUrl(context) {
    if (!CONFIG.ENABLE_URL_ANALYSIS) {
      return { score: 0, flags: [], categoryScores: emptyCategoryScores() };
    }
    let score = 0;
    const flags = [];
    const categoryScores = emptyCategoryScores();
    const { hostname, normalizedHost, brands, storageKeywords } = context;
    HOSTNAME_PATTERNS.forEach((item) => {
      const isShortGeneric = isShortGenericTerm(item.term);
      const matched = isShortGeneric ? context.hostnameSegments.some((segment) => segment === item.term) : normalizedHost.includes(item.term);
      if (matched) {
        score += item.score;
        categoryScores[item.category] += item.score;
        flags.push(`Hostname pattern: ${item.term}`);
        log(`${item.term} (+${item.score})`);
      }
    });
    brands.forEach((brand) => {
      const normalizedBrand = normalizeForHost(brand);
      if (normalizedBrand && normalizedHost.includes(normalizedBrand)) {
        score += 50;
        categoryScores.suspicious += 50;
        flags.push(`Blacklist brand: ${brand}`);
        log(`Blacklist brand: ${brand} (+50)`);
      }
    });
    storageKeywords.forEach((keyword) => {
      const normalizedKeyword = normalizeForHost(keyword);
      if (normalizedKeyword && normalizedHost.includes(normalizedKeyword)) {
        score += 25;
        categoryScores.suspicious += 25;
        flags.push(`Stored keyword in host: ${keyword}`);
        log(`Stored keyword in host: ${keyword} (+25)`);
      }
    });
    const numberCount = (hostname.match(/\d/g) || []).length;
    if (numberCount >= 3) {
      score += 15;
      categoryScores.suspicious += 15;
      flags.push("Number spam detected");
      log("Number spam detected (+15)");
    }
    ["777", "888", "999", "666"].forEach((pattern) => {
      if (hostname.includes(pattern)) {
        score += 10;
        categoryScores.suspicious += 10;
        flags.push(`Lucky number mutation: ${pattern}`);
        log(`Lucky number mutation: ${pattern} (+10)`);
      }
    });
    const suspiciousLetters = (hostname.match(/[xzq]/gi) || []).length;
    if (suspiciousLetters >= 4) {
      score += 10;
      categoryScores.suspicious += 10;
      flags.push("Suspicious repeated letters");
      log("Suspicious repeated letters (+10)");
    }
    const separatorCount = (hostname.match(/[-_]/g) || []).length;
    if (separatorCount >= 2) {
      score += 10;
      categoryScores.suspicious += 10;
      flags.push("Suspicious separators detected");
      log("Suspicious separators detected (+10)");
    }
    if (hostname.length >= 25 && numberCount >= 3) {
      score += 10;
      categoryScores.suspicious += 10;
      flags.push("Long suspicious hostname");
      log("Long suspicious hostname (+10)");
    }
    if (/[bcdfghjklmnpqrstvwxyz]{7,}/i.test(hostname)) {
      score += 10;
      categoryScores.suspicious += 10;
      flags.push("Randomized hostname pattern");
      log("Randomized hostname pattern (+10)");
    }
    const stuffingTerms = [
      ...DATABASE.strongAdult,
      ...DATABASE.strongGambling,
      ...DATABASE.weakGambling
    ];
    const stuffingCount = new Set(
      stuffingTerms.map(normalizeForHost).filter((term) => term && normalizedHost.includes(term))
    ).size;
    if (stuffingCount >= 3) {
      score += 20;
      categoryScores.suspicious += 20;
      flags.push("Suspicious keyword stuffing");
      log("Suspicious keyword stuffing (+20)");
    }
    log(`URL RISK SCORE: ${score}`);
    return { score, flags, categoryScores };
  }
  function isSafeDomain(hostname) {
    return DATABASE.safeDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  }
  function calculateKeywordDensity(text, keywords) {
    let totalMatches = 0;
    const normalizedText = normalizeText(text);
    keywords.forEach((keyword) => {
      const normalizedKeyword = normalizeText(keyword);
      if (!normalizedKeyword) return;
      const regex = wordBoundaryRegex(normalizedKeyword);
      const matches = normalizedText.match(regex);
      if (matches) {
        totalMatches += matches.length;
      }
    });
    return totalMatches;
  }
  function analyzeDensity(pageText) {
    if (!CONFIG.ENABLE_DENSITY_ANALYSIS) {
      return { score: 0, density: 0, level: "Disabled" };
    }
    const allStrongKeywords = [
      ...DATABASE.strongAdult,
      ...DATABASE.strongGambling
    ];
    const density = calculateKeywordDensity(pageText, allStrongKeywords);
    let score = 0;
    let level = "None";
    log(`Keyword density: ${density}`);
    if (density >= CONFIG.DENSITY_HIGH) {
      score += 15;
      level = "High";
      log("HIGH keyword density (+40)");
    } else if (density >= CONFIG.DENSITY_MEDIUM) {
      score += 8;
      level = "Medium";
      log("MEDIUM keyword density (+25)");
    } else if (density >= CONFIG.DENSITY_LOW) {
      score += 3;
      level = "Low";
      log("LOW keyword density (+10)");
    }
    return { score, density, level };
  }
  function collectMetadataText() {
    if (!CONFIG.ENABLE_METADATA_SCAN) {
      return "";
    }
    let metadataText = "";
    const images = document.querySelectorAll("img");
    const metaTags = document.querySelectorAll("meta[name], meta[property]");
    images.forEach((img) => {
      metadataText += ` ${img.alt || ""} ${img.title || ""} ${img.src || ""}`;
    });
    metaTags.forEach((meta) => {
      metadataText += ` ${meta.getAttribute("content") || ""}`;
    });
    log(`Metadata scanned: ${images.length} images, ${metaTags.length} meta tags`);
    return metadataText;
  }
  function analyzeContent(pageText, pageTitle, storageKeywords) {
    let score = 0;
    const matchedPhrases = [];
    const matchedKeywords = [];
    const categoryScores = emptyCategoryScores();
    const keywordGroups = [
      { keywords: DATABASE.weakAdult, category: "adult", score: 2 },
      { keywords: DATABASE.weakGambling, category: "gambling", score: 2 },
      { keywords: storageKeywords, category: "suspicious", score: 3 }
    ];
    keywordGroups.forEach((group) => {
      group.keywords.forEach((keyword) => {
        const normalizedKeyword = normalizeText(keyword);
        if (!normalizedKeyword) return;
        const regex = wordBoundaryRegex(normalizedKeyword);
        if (regex.test(pageText)) {
          score += group.score;
          categoryScores[group.category] += group.score;
          matchedKeywords.push(keyword);
          log(`Weak keyword: ${keyword} (+${group.score})`);
        }
      });
    });
    DATABASE.suspiciousPhrases.forEach((phrase) => {
      const normalizedPhrase = normalizeText(phrase);
      if (!normalizedPhrase) return;
      const regex = wordBoundaryRegex(normalizedPhrase);
      if (regex.test(pageText)) {
        score += 30;
        const category = classifyTerm(phrase);
        categoryScores[category] += 30;
        matchedPhrases.push(phrase);
        log(`Phrase detected: ${phrase} (+30)`);
      }
    });
    DATABASE.strongIntent.forEach((word) => {
      const normalizedWord = normalizeText(word);
      if (!normalizedWord) return;
      const regex = wordBoundaryRegex(normalizedWord);
      if (regex.test(pageText)) {
        score += 25;
        const category = classifyTerm(word);
        categoryScores[category] += 25;
        matchedPhrases.push(word);
        log(`Strong intent: ${word} (+25)`);
      }
    });
    const titleKeywords = [
      ...DATABASE.strongAdult,
      ...DATABASE.strongGambling
    ];
    if (titleKeywords.some((keyword) => {
      const normalizedKeyword = normalizeText(keyword);
      if (!normalizedKeyword) return false;
      return wordBoundaryRegex(normalizedKeyword).test(pageTitle);
    })) {
      score += 15;
      categoryScores.suspicious += 15;
      log("Suspicious title (+15)");
    }
    let educationCount = 0;
    const EDUCATION_CAP = 1;
    DATABASE.educational.forEach((word) => {
      const normalizedWord = normalizeText(word);
      if (!normalizedWord) return;
      const regex = wordBoundaryRegex(normalizedWord);
      if (regex.test(pageText) && educationCount < EDUCATION_CAP) {
        score -= CONFIG.EDUCATIONAL_REDUCTION;
        educationCount++;
        log(`Educational signal: ${word} (-${CONFIG.EDUCATIONAL_REDUCTION})`);
      }
    });
    return { score, matchedPhrases, matchedKeywords, categoryScores };
  }
  function classifyTerm(term) {
    const normalizedTerm = normalizeText(term);
    const adultHit = [...DATABASE.strongAdult, ...DATABASE.weakAdult].some((keyword) => normalizedTerm.includes(normalizeText(keyword)));
    const gamblingHit = [...DATABASE.strongGambling, ...DATABASE.weakGambling].some((keyword) => normalizedTerm.includes(normalizeText(keyword)));
    if (adultHit && !gamblingHit) return "adult";
    if (gamblingHit && !adultHit) return "gambling";
    return "suspicious";
  }
  function createEmptyOCRAnalysis() {
    return {
      score: 0,
      categoryScores: {
        adult: 0,
        gambling: 0
      },
      matchedKeywords: [],
      matchedPhrases: [],
      extractedText: [],
      signalCount: 0,
      confidence: "none"
    };
  }
  function analyzeOCRText(ocrResults = []) {
    const analysis = createEmptyOCRAnalysis();
    for (const result of ocrResults) {
      const rawText = result?.text || "";
      const normalized = normalizeText(rawText);
      if (!normalized || normalized.length < 3) {
        continue;
      }
      analysis.extractedText.push(normalized);
      DATABASE.strongAdult.forEach((keyword) => {
        if (normalized.includes(normalizeText(keyword))) {
          analysis.score += 25;
          analysis.categoryScores.adult += 25;
          analysis.signalCount++;
          analysis.matchedKeywords.push(keyword);
        }
      });
      DATABASE.weakAdult.forEach((keyword) => {
        if (normalized.includes(normalizeText(keyword))) {
          analysis.score += 8;
          analysis.categoryScores.adult += 8;
          analysis.signalCount++;
          analysis.matchedKeywords.push(keyword);
        }
      });
      DATABASE.strongGambling.forEach((keyword) => {
        if (normalized.includes(normalizeText(keyword))) {
          analysis.score += 25;
          analysis.categoryScores.gambling += 25;
          analysis.signalCount++;
          analysis.matchedKeywords.push(keyword);
        }
      });
      DATABASE.weakGambling.forEach((keyword) => {
        if (normalized.includes(normalizeText(keyword))) {
          analysis.score += 8;
          analysis.categoryScores.gambling += 8;
          analysis.signalCount++;
          analysis.matchedKeywords.push(keyword);
        }
      });
      DATABASE.suspiciousPhrases.forEach((phrase) => {
        if (normalized.includes(normalizeText(phrase))) {
          analysis.score += 15;
          analysis.signalCount++;
          analysis.matchedPhrases.push(phrase);
        }
      });
    }
    analysis.matchedKeywords = [...new Set(analysis.matchedKeywords)];
    analysis.matchedPhrases = [...new Set(analysis.matchedPhrases)];
    if (analysis.score < 15 && analysis.signalCount <= 1) {
      analysis.score = 0;
    }
    if (analysis.score >= 80) {
      analysis.confidence = "high";
    } else if (analysis.score >= 40) {
      analysis.confidence = "medium";
    } else if (analysis.score > 0) {
      analysis.confidence = "low";
    }
    return analysis;
  }
  function buildThreatReport({
    urlAnalysis,
    densityAnalysis,
    contentAnalysis,
    ocrAnalysis = createEmptyOCRAnalysis(),
    visualAnalysis = createEmptyVisualAnalysis()
  }) {
    let ocrWeight = 0.5;
    if (ocrAnalysis.confidence === "medium") {
      ocrWeight = 0.7;
    }
    if (ocrAnalysis.confidence === "high") {
      ocrWeight = 1;
    }
    let weightedOCRScore = Math.floor(
      (ocrAnalysis.score || 0) * ocrWeight
    );
    let correlationBonus = 0;
    if (ocrAnalysis.score >= 40 && urlAnalysis.score >= 40) {
      correlationBonus += 25;
      log("OCR + URL correlation bonus (+25)");
    }
    if (ocrAnalysis.score >= 40 && densityAnalysis.score >= 25) {
      correlationBonus += 20;
      log("OCR + Density correlation bonus (+20)");
    }
    if (ocrAnalysis.score >= 40 && contentAnalysis.score >= 40) {
      correlationBonus += 20;
      log("OCR + Content correlation bonus (+20)");
    }
    if (ocrAnalysis.signalCount <= 1 && densityAnalysis.score === 0 && urlAnalysis.score < 20) {
      weightedOCRScore = 0;
      log("Weak isolated OCR signal ignored");
    }
    const {
      weightedVisualScore,
      visualCorrelation,
      visualWeight
    } = fuseVisualThreat({
      urlAnalysis,
      densityAnalysis,
      contentAnalysis,
      ocrAnalysis,
      visualAnalysis
    });
    if (visualAnalysis.suppressionApplied) {
      log(`Visual suppression applied: ${visualAnalysis.suppressionApplied}`);
    }
    if (weightedVisualScore > 0) {
      log(`Visual fusion: raw=${visualAnalysis.score}, weighted=${weightedVisualScore}, correlation=${visualCorrelation}`);
    }
    const riskScore = Math.max(
      0,
      urlAnalysis.score + densityAnalysis.score + contentAnalysis.score + weightedOCRScore + correlationBonus + weightedVisualScore + visualCorrelation
    );
    const categoryScores = mergeCategoryScores(
      urlAnalysis.categoryScores,
      contentAnalysis.categoryScores,
      ocrAnalysis.categoryScores,
      visualAnalysis.categoryScores
    );
    return {
      riskScore,
      threatLevel: getThreatLevel(riskScore),
      threatCategory: getThreatCategory(categoryScores),
      riskBreakdown: {
        url: urlAnalysis.score,
        content: contentAnalysis.score,
        density: densityAnalysis.score,
        ocr: weightedOCRScore,
        correlation: correlationBonus,
        visual: weightedVisualScore,
        visualRaw: visualAnalysis.score || 0,
        visualCorrelation,
        visualWeight,
        visualCategory: visualAnalysis.visualCategory || "SAFE",
        visualSuppression: visualAnalysis.suppressionApplied || null,
        threshold: CONFIG.BLOCK_THRESHOLD,
        cappedScore: Math.min(riskScore, CONFIG.SCORE_CAP)
      },
      densityLevel: densityAnalysis.level,
      ocrAnalysis,
      visualAnalysis,
      shouldBlock: riskScore >= CONFIG.BLOCK_THRESHOLD
    };
  }
  function getThreatLevel(score) {
    if (score >= 250) return "Critical";
    if (score >= 150) return "Dangerous";
    if (score >= 100) return "High Risk";
    if (score >= 70) return "Elevated";
    if (score >= 40) return "Medium";
    return "Low";
  }
  function getThreatCategory(scores) {
    const hasAdult = scores.adult >= 25;
    const hasGambling = scores.gambling >= 25;
    if (hasAdult && hasGambling) return "Mixed Threat";
    if (hasAdult) return "Adult Content";
    if (hasGambling) return "Gambling";
    return "Suspicious Domain";
  }
  function emptyCategoryScores() {
    return { adult: 0, gambling: 0, suspicious: 0 };
  }
  function mergeCategoryScores(...scores) {
    return scores.reduce((total, item) => ({
      adult: total.adult + (item?.adult || 0),
      gambling: total.gambling + (item?.gambling || 0),
      suspicious: total.suspicious + (item?.suspicious || 0)
    }), emptyCategoryScores());
  }
  var pageAlreadyBlocked = false;
  function blockPage(report) {
    if (pageAlreadyBlocked) return;
    pageAlreadyBlocked = true;
    try {
      window.stop();
    } catch (e) {
    }
    chrome.runtime.sendMessage({
      action: "BLOCK_PAGE",
      url: report.hostname,
      ocrAnalysis: report.ocrAnalysis || {},
      visualAnalysis: report.visualAnalysis || {},
      report: true,
      pageText: report.pageText,
      matchedPhrases: report.matchedPhrases || [],
      matchedKeywords: report.matchedKeywords || [],
      riskScore: report.riskScore,
      threatLevel: report.threatLevel,
      threatCategory: report.threatCategory,
      riskBreakdown: report.riskBreakdown,
      keywordDensity: report.keywordDensity || 0,
      densityLevel: report.densityLevel || "None",
      urlRiskScore: report.urlRiskScore || 0,
      urlFlags: report.urlFlags || []
    });
  }
  function isScanStale(context) {
    return new Promise((resolve) => {
      chrome.storage.local.get("blacklistRevision", (result) => {
        resolve((result.blacklistRevision ?? 0) !== (context.listRevision ?? 0));
      });
    });
  }
  async function scanPage(context) {
    if (!document.body) return;
    const scanContext = activePageContext || context;
    const scanStartedAt = performance.now();
    const evaluationSummary = createEvaluationSummary();
    if (pageScanInProgress) {
      log("Scan already in progress, skipping duplicate request");
      return;
    }
    pageScanInProgress = true;
    try {
      cleanupOCRCache();
      const rawPageText = document.body.innerText || "";
      const metadataText = collectMetadataText();
      const pageText = normalizeText(`${rawPageText} ${metadataText}`);
      const pageTitle = normalizeText(document.title || "");
      scanContext.ocrAnalysis = createEmptyOCRAnalysis();
      if (shouldRunOCR()) {
        ocrInProgress = true;
        const candidates = getCandidateImages();
        const ocrStartedAt = performance.now();
        evaluationSummary.candidates.ocr = candidates.length;
        log(`OCR: ${candidates.length} candidate images selected`);
        let ocrResults = [];
        try {
          for (const candidate of candidates) {
            try {
              const result = await scanImageOCR(candidate);
              if (result && result.text) {
                ocrResults.push({
                  text: result.text,
                  source: candidate.src
                });
              }
            } catch (e) {
              log(`OCR error on ${candidate.src}: ${e?.message || e}`);
            }
          }
          log(`OCR completed. OCR results: ${ocrResults.length}`);
        } finally {
          evaluationSummary.timings.ocrMs = Math.round(performance.now() - ocrStartedAt);
          ocrInProgress = false;
        }
        const ocrAnalysis = analyzeOCRText(ocrResults);
        log(
          `OCR Threat Score: ${ocrAnalysis.score} (${ocrAnalysis.confidence})`
        );
        log(
          `OCR Keywords: ${ocrAnalysis.matchedKeywords.join(", ")}`
        );
        scanContext.ocrAnalysis = ocrAnalysis;
      }
      const urlAnalysis = analyzeUrl(scanContext);
      const densityAnalysis = analyzeDensity(pageText);
      const contentAnalysis = analyzeContent(pageText, pageTitle, scanContext.storageKeywords);
      scanContext.visualAnalysis = createEmptyVisualAnalysis();
      if (shouldRunVisual({ urlAnalysis, densityAnalysis, contentAnalysis })) {
        const visualCandidates = getCandidateVisualImages();
        evaluationSummary.candidates.visual = visualCandidates.length;
        scanContext.visualAnalysis = await runVisualAnalysis(visualCandidates, {
          urlAnalysis,
          densityAnalysis,
          contentAnalysis,
          educationalHit: detectEducationalHit(pageText),
          pageText,
          pageTitle,
          evaluationSummary
        });
        evaluationSummary.timings.visualQueueMs = scanContext.visualAnalysis.queueMs || scanContext.visualAnalysis.inferenceMs || 0;
      }
      const threat = buildThreatReport({
        urlAnalysis,
        densityAnalysis,
        contentAnalysis,
        ocrAnalysis: scanContext.ocrAnalysis,
        visualAnalysis: scanContext.visualAnalysis
      });
      log(`FINAL RISK SCORE: ${threat.riskScore} (${threat.threatLevel}, ${threat.threatCategory})`);
      if (threat.riskBreakdown?.visual > 0) {
        log(`Visual breakdown: raw=${threat.riskBreakdown.visualRaw}, weighted=${threat.riskBreakdown.visual}, correlation=${threat.riskBreakdown.visualCorrelation}`);
      }
      evaluationSummary.timings.totalScanMs = Math.round(performance.now() - scanStartedAt);
      evaluationSummary.visual = {
        ...buildVisualEvaluation(scanContext.visualAnalysis),
        offscreenMetrics: evaluationSummary.visual.offscreenMetrics || null
      };
      evaluationSummary.scoring = {
        riskScore: threat.riskScore,
        threatLevel: threat.threatLevel,
        threatCategory: threat.threatCategory,
        riskBreakdown: threat.riskBreakdown
      };
      logEvaluationSummary(evaluationSummary);
      if (threat.shouldBlock) {
        if (await isScanStale(scanContext)) {
          log("Blacklist updated during scan, deferring block until rescan");
          return;
        }
        log("BLOCK THRESHOLD REACHED");
        blockPage({
          hostname: scanContext.hostname,
          pageText,
          matchedPhrases: contentAnalysis.matchedPhrases,
          matchedKeywords: contentAnalysis.matchedKeywords,
          ocrAnalysis: scanContext.ocrAnalysis,
          visualAnalysis: scanContext.visualAnalysis,
          keywordDensity: densityAnalysis.density,
          urlRiskScore: urlAnalysis.score,
          urlFlags: urlAnalysis.flags,
          ...threat
        });
        return;
      }
      log("Site considered safe");
    } finally {
      pageScanInProgress = false;
    }
  }
  function startScanning(context) {
    activePageContext = context;
    clearTimeout(initialScanTimeout);
    initialScanTimeout = setTimeout(() => {
      scanPage(activePageContext);
    }, 2500);
    if (!CONFIG.ENABLE_DOM_MONITORING || !document.body) {
      return;
    }
    if (domObserver) {
      return;
    }
    domObserver = new MutationObserver(() => {
      clearTimeout(domScanTimeout);
      domScanTimeout = setTimeout(() => {
        if (!activePageContext || pageAlreadyBlocked) return;
        log("DOM change detected, rescanning page");
        scanPage(activePageContext);
      }, 1e3);
    });
    domObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }
  function log(message) {
    if (CONFIG.ENABLE_LOGGING) {
      console.log(`[AegisWeb] ${message}`);
    }
  }
})();
