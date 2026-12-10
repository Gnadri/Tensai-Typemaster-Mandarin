// Same key/value format as AsyncStorage's web implementation. Storage errors
// remain rejected promises so the existing recovery logic can handle them.
const storage = {
  async getItem(key: string): Promise<string | null> {
    return window.localStorage.getItem(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    window.localStorage.setItem(key, value);
  },
  async multiSet(entries: [string, string][]): Promise<void> {
    await Promise.all(entries.map(([key, value]) => storage.setItem(key, value)));
  },
};
export default storage;
