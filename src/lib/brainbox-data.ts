// Compatibility shim — the app is now backed by the localStorage store in
// `brainbox-store.ts`. This file only re-exports canonical types so any older
// imports keep compiling. Do NOT add sample data here — all content is
// user-created via CRUD.

export type {
  Space,
  Hero,
  LiveApp,
  LiveAppType,
} from "./brainbox-store";
