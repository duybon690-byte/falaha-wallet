// Global JSX + React namespaces (script file, no imports/exports).
declare namespace React {
  type KeyboardEvent<T = any> = { key: string; preventDefault(): void; currentTarget: T };
  type ReactElement = any;
}
declare namespace JSX {
  type Element = any;
  type Handler = (e: any) => void;
  interface IntrinsicElements {
    [tag: string]: {
      [prop: string]: any;
      ref?: ((el: any) => void) | { current: any } | null;
      onChange?: Handler; onClick?: Handler; onBlur?: Handler; onKeyDown?: Handler; onScroll?: Handler; onSubmit?: Handler;
    };
  }
  interface IntrinsicAttributes { key?: string | number | null }
  interface ElementChildrenAttribute { children: {} }
}
