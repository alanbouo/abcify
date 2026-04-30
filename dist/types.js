"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversionError = void 0;
class ConversionError extends Error {
    constructor(code, description, location, element) {
        super(description);
        this.name = 'ConversionError';
        this.code = code;
        this.description = description;
        this.location = location;
        this.element = element;
    }
}
exports.ConversionError = ConversionError;
//# sourceMappingURL=types.js.map