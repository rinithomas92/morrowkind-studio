import { beforeEach, expect, it, vi } from "vitest";
import {
  emptyLibrary,
  localLibraryRepository,
} from "../src/storage/libraryRepository";
const storage = vi.hoisted(() => ({ getItem: vi.fn(), setItem: vi.fn() }));
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: storage,
}));
beforeEach(() => vi.resetAllMocks());
it("opens an empty workspace only when no saved data exists", async () => {
  storage.getItem.mockResolvedValue(null);
  expect(await localLibraryRepository.load()).toEqual(emptyLibrary);
});
it("does not overwrite corrupted or unsupported saved data", async () => {
  for (const raw of ["broken json", JSON.stringify({ schemaVersion: 99 })]) {
    storage.getItem.mockResolvedValue(raw);
    await expect(localLibraryRepository.load()).rejects.toThrow();
  }
  expect(storage.setItem).not.toHaveBeenCalled();
});
it("surfaces failed writes instead of claiming the draft was saved", async () => {
  storage.setItem.mockRejectedValue(new Error("Storage full"));
  await expect(localLibraryRepository.save(emptyLibrary)).rejects.toThrow(
    "Storage full",
  );
});
