/** A note needs some text. */
export const validateNoteRequired = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0 ? undefined : "resources.notes.validation.note_required";
