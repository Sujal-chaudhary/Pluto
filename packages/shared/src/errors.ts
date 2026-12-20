// 1. Allowed error labels (Union Type — catches typos at compile time)
export type ErrorCode =
    | "CONFIG_INVALID"
    | "VALIDATION_ERROR"
    | "POLICY_DENIED"
    | "PROVIDER_ERROR"
    | "WORKSPACE_ERROR"
    | "EXECUTION_ERROR"
    | "INTERNAL_ERROR";

// 2. Options object passed when creating a PlutoError
//An interface describes the structure of an object.now we can create object using this blueprint
export interface PlutoErrorOptions {
    code: ErrorCode; //error category
    retryable?: boolean; //Whether retrying might work
    details?: Record<string, unknown>;//	Additional error information
    cause?: unknown;//Original error that caused this error
}

// 3. PlutoError inherits the properties and functionality of JavaScript's built-in Error class.
export class PlutoError extends Error {
    readonly code: ErrorCode;
    readonly retryable: boolean;
    readonly details: Record<string, unknown> | undefined;

    constructor(message: string, options: PlutoErrorOptions) {
        /* Because PlutoError extends Error, you need to initialize the parent class.
          That's what super() does. it calls the parent constructor*/
        super(message, options.cause !== undefined ? { cause: options.cause } : undefined);

        this.name = new.target.name;
        this.code = options.code;
        this.retryable = options.retryable ?? false;
        this.details = options.details;
    }
}

export function isPlutoError(value: unknown): value is PlutoError {
  return value instanceof PlutoError;
}


