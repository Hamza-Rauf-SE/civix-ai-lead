import React, { useState } from "react";
import { Box, IconButton, TextField, Button } from "@mui/material";
import { useFormContext } from "react-hook-form";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";

const MAX_FIELDS = 5;

type CustomField = {
  name: "";
  value: "";
};

const CustomFieldsManager = () => {
  const { setValue } = useFormContext();
  const [fields, setFields] = useState<CustomField[]>([]);

  const handleAdd = () => {
    if (fields.length < MAX_FIELDS) {
      setFields([...fields, { name: "", value: "" }]);
    }
  };

  const handleRemove = (index: number) => {
    const updated = fields.filter((_, idx) => idx !== index);
    setFields(updated);
    updateParentForm(updated);
  };

  const handleChange = (index: number, key: "name" | "value", val: string) => {
    const updated = fields.map((field, idx) => (idx === index ? { ...field, [key]: val } : field));
    setFields(updated);
    updateParentForm(updated);
  };

  const updateParentForm = (fieldArray: { name: string; value: string }[]) => {
    const mapped = fieldArray.reduce(
      (acc, cur) => {
        if (cur.name.trim()) {
          acc[cur.name.trim()] = cur.value;
        }
        return acc;
      },
      {} as Record<string, string>
    );
    setValue("customFields", mapped, { shouldValidate: true, shouldDirty: true });
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      {fields.length < MAX_FIELDS && (
        <Button
          variant="text"
          onClick={handleAdd}
          startIcon={<AddIcon />}
          sx={{
            width: "fit-content",
            fontSize: "14px",
            height: "30px",
            mt: 1
          }}
        >
          Add Custom Field
        </Button>
      )}
      {fields.map((field, idx) => (
        <Box key={idx} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <TextField placeholder="Field Name" value={field.name} onChange={(e) => handleChange(idx, "name", e.target.value)} sx={{ flex: 1 }} size="small" />
          <TextField placeholder="Field Value" value={field.value} onChange={(e) => handleChange(idx, "value", e.target.value)} sx={{ flex: 1 }} size="small" />
          {fields.length > 0 && (
            <IconButton onClick={() => handleRemove(idx)} size="small" color="error">
              <DeleteIcon />
            </IconButton>
          )}
        </Box>
      ))}
    </Box>
  );
};

export default CustomFieldsManager;
