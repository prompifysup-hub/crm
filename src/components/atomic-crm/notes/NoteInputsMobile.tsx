import {
  required,
  useInput,
  useTranslate,
  ValidationError,
} from "ra-core";
import { AutocompleteInput, ReferenceInput } from "prompify-crm-kit/admin";

import { contactOptionText } from "../misc/ContactOption";
import { foreignKeyMapping } from "./foreignKeyMapping";
import { validateNoteRequired } from "./noteModel";

export const NoteInputsMobile = ({
  selectContact,
}: {
  selectContact?: boolean;
}) => {
  const translate = useTranslate();
  const { field, fieldState } = useInput({
    source: "text",
    validate: validateNoteRequired,
  });

  return (
    <div className="flex flex-col flex-1 -m-4">
      <div className="flex-1 flex flex-col">
        <textarea
          {...field}
          // focused by FormDrawer once open: autoFocus would fire while the drawer
          // still slides in, and iOS would scroll the form out of view
          data-autofocus
          placeholder={translate("resources.notes.inputs.add_note")}
          className="flex-1 min-h-0 resize-none bg-background p-4 outline-none text-base"
        />
        {fieldState.error && (
          <p className="px-4 text-sm text-destructive">
            <ValidationError error={fieldState.error.message ?? ""} />
          </p>
        )}
      </div>
      {selectContact && (
        <div className="px-4 py-4">
          <ReferenceInput
            source={foreignKeyMapping["contacts"]}
            reference="contacts"
          >
            <AutocompleteInput
              label="resources.notes.fields.contact_id"
              optionText={contactOptionText}
              helperText={false}
              validate={required()}
              modal
            />
          </ReferenceInput>
        </div>
      )}
    </div>
  );
};
