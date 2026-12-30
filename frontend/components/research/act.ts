/** Tells the object of the room what the reader is doing in its section. Nobody listens when the finds are read as a page. */
export const act = (find: string, value: number) => { window.dispatchEvent(new CustomEvent("rx-act", { detail: { find, value } })); };
