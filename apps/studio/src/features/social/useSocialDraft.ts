import { useEffect, useState, type SetStateAction } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  draftSchema,
  initialBrief,
  starterScript,
  type SocialDraft,
} from "./schema";

const key = "morrowkind.social-draft.v1";
export function useSocialDraft() {
  const [draft, setDraft] = useState<SocialDraft>({
    brief: initialBrief,
    script: starterScript,
    origin: "Manual starter",
  });
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((value) => {
        const saved = value ? draftSchema.parse(JSON.parse(value)) : null;
        if (active) {
          if (saved) setDraft(saved);
          setReady(true);
        }
      })
      .catch(() => {
        if (active)
          setMessage(
            "Unable to open the saved social draft. Reload to retry; existing data has not been overwritten.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    try {
      await AsyncStorage.setItem(key, JSON.stringify(draftSchema.parse(draft)));
      setMessage("Social draft saved on this device.");
    } catch {
      setMessage("Could not save. Keep this screen open and try again.");
    } finally {
      setSaving(false);
    }
  }
  function editDraft(next: SetStateAction<SocialDraft>) {
    setMessage("");
    setDraft(next);
  }
  return { draft, setDraft: editDraft, ready, message, saving, save };
}
