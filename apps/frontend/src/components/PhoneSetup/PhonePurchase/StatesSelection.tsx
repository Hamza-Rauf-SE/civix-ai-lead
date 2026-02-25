/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Typography, Button } from "@mui/material";
import { US_STATE_OPTIONS } from "@/utils/constants";
import CustomMultiSelectDropdown from "@/components/Fields/CustomMultiSelectDropdown";
import CustomLabelTextField from "@/components/Fields/CustomLabelTextField";
import colors from "@/styles/Colors";

interface StatesSelectionProps {
  selectedStates: string[];
  control: any;
  stateQuantities: { [key: string]: string };
  setValue: any;
}

const StatesSelection = ({ selectedStates, control, setValue }: StatesSelectionProps) => {
  const UPDATED_US_STATE_OPTIONS = US_STATE_OPTIONS.slice(1);
  const getStateName = (stateValue: string) => {
    const state = UPDATED_US_STATE_OPTIONS.find((option) => option.value === stateValue);
    return state ? state.label : stateValue;
  };

  const areAllStatesSelected = selectedStates.length === UPDATED_US_STATE_OPTIONS.length;

  const handleSelectAllToggle = () => {
    if (areAllStatesSelected) {
      setValue("selectedStates", []);
    } else {
      const allStateValues = UPDATED_US_STATE_OPTIONS.map((option) => option.value);
      setValue("selectedStates", allStateValues);
    }
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", flex: 1 }}>
        <Button
          variant="text"
          onClick={handleSelectAllToggle}
          sx={{
            minWidth: 110,
            color: colors.AreBlue,
            "&:hover": {
              backgroundColor: "transparent"
            }
          }}
        >
          {areAllStatesSelected ? "Unselect All" : "Select All"}
        </Button>
      </Box>

      <CustomMultiSelectDropdown placeholder="Select states you want phone numbers in" control={control} name="selectedStates" options={UPDATED_US_STATE_OPTIONS} />

      {selectedStates.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 600, mb: 2, color: "white" }}>Number of phone numbers per state:</Typography>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "space-between", maxHeight: "260px", height: "100%", overflow: "auto", padding: '0px 15px' }}>
            {selectedStates.map((stateValue) => (
              <Box key={stateValue} sx={{ display: "flex", alignItems: "center", gap: 2, width: "220px", justifyContent: "space-between" }}>
                <Typography sx={{ color: "white", fontSize: 14, minWidth: 120, fontWeight: 500 }}>{getStateName(stateValue)}:</Typography>
                <Box sx={{ width: '50px' }}>
                  <CustomLabelTextField control={control} name={`stateQuantities.${stateValue}`} placeholder="1" type="number" maxLength={1} />
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default StatesSelection;
