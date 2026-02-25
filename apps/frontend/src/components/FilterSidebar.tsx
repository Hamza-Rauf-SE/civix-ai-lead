/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { Dispatch, SetStateAction } from "react";
import { Drawer, Box, IconButton, Button } from "@mui/material";
import colors from "@/styles/Colors";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CustomDropdown from "./Fields/CustomDropdown";
import CustomLabelTextField from "./Fields/CustomLabelTextField";
import CustomRadioSwitch from "./Fields/CustomRadioSwitch";
import ClearIcon from "@mui/icons-material/ClearSharp";
import SearchIcon from "@mui/icons-material/SearchSharp";
import { DISPOSITION_TAGS_OPTIONS, LEAD_VENDORS_OPTIONS, ONLY_SHOW_OPTIONS, TIMEZONES_OPTIONS, US_STATE_OPTIONS } from "@/utils/constants";
import { Control } from "react-hook-form";
import CustomMultiSelectDropdown from "./Fields/CustomMultiSelectDropdown";
interface FilterSidebarProps {
  open: boolean;
  onClose: Dispatch<SetStateAction<boolean>>;
  control: Control<any>;
  onSearch: () => void;
  onReset: () => void;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ open, onClose, control, onSearch, onReset }) => {
  const onDrawerClose = () => {
    onClose(false);
  };

  const onFilterSearch = () => {
    onDrawerClose();
    onSearch();
  };

  const onFilterReset = () => {
    onDrawerClose();
    onReset();
  };
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onDrawerClose}
      variant="persistent"
      sx={{
        "& .MuiDrawer-paper": {
          overflow: "visible"
        }
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: 320,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #1A1146, #1D1A36, #25185D)",
          p: 2
        }}
      >
        <Box sx={{ padding: "20px 0px", display: "flex", flexDirection: "column", gap: 2, borderBottom: `0.5px solid ${colors.Charcoal}` }}>
          <CustomDropdown name="leadVendors" control={control} options={LEAD_VENDORS_OPTIONS} label="Vendor" />
          <CustomDropdown name="states" control={control} options={US_STATE_OPTIONS} label="State" />
          <CustomDropdown name="timeZones" control={control} options={TIMEZONES_OPTIONS} label="Timezone" />
          <CustomDropdown name="onlyShow" control={control} options={ONLY_SHOW_OPTIONS} label="Only show" />
          <CustomMultiSelectDropdown name="includedTags" control={control} options={DISPOSITION_TAGS_OPTIONS} label="Included tags" />
          <CustomMultiSelectDropdown name="excludedTags" control={control} options={DISPOSITION_TAGS_OPTIONS} label="Excluded tags" />
          <CustomLabelTextField name="namePhoneEmail" control={control} placeholder="Enter name, phone, or email" label="Name, Phone or Email" />
          <CustomRadioSwitch name="blocked" control={control} label="Show blocked" />

          <Box sx={{ display: "flex", gap: 2, alignSelf: "flex-end", width: "100%" }}>
            <Button
              variant="outlined"
              startIcon={<ClearIcon />}
              sx={{ "&.MuiButton-root": { flex: 1, fontSize: "16px", height: "30px", minWidth: "0px", width: "auto" } }}
              onClick={onFilterReset}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              startIcon={<SearchIcon />}
              sx={{
                flex: 1,
                color: colors.White,
                backgroundColor: colors.MajorelleBlue,
                "&.MuiButton-root": { flex: 1, fontSize: "16px", fontWeight: "600", height: "30px", minWidth: "0px", width: "auto" }
              }}
              onClick={onFilterSearch}
            >
              Search
            </Button>
          </Box>
        </Box>

        <IconButton
          onClick={onDrawerClose}
          sx={{
            position: "absolute",
            left: -60,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 999,
            background: colors.MajorelleBlue,
            color: colors.White,
            boxShadow: 2,
            "&:hover": {
              backgroundColor: colors.MajorelleBlue,
              boxShadow: 3
            }
          }}
        >
          <ChevronRightIcon fontSize="large" />
        </IconButton>
      </Box>
    </Drawer>
  );
};

export default FilterSidebar;
