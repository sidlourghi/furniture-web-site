declare global {
  interface Window {
    __orderFeedback: {
      (msg: string, isError?: boolean): void;
      timer?: ReturnType<typeof setTimeout>;
    };
  }
}
export {};