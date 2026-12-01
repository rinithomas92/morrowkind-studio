import AsyncStorage from "@react-native-async-storage/async-storage";
import { librarySchema, type Library } from "../domain/models";

const KEY = "morrowkind.library.v1";
export const emptyLibrary: Library = {
  schemaVersion: 1,
  projects: [],
  favourites: [],
  presets: [],
};
export interface LibraryRepository {
  load(): Promise<Library>;
  save(library: Library): Promise<void>;
}

export const localLibraryRepository: LibraryRepository = {
  async load() {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === null) return emptyLibrary;
    const result = librarySchema.safeParse(JSON.parse(raw));
    if (!result.success)
      throw new Error(
        "Saved data could not be read. It has not been overwritten.",
      );
    return result.data;
  },
  async save(library) {
    await AsyncStorage.setItem(
      KEY,
      JSON.stringify(librarySchema.parse(library)),
    );
  },
};
