import { FormControl, RadioGroup, FormControlLabel, Radio, Typography } from "@mui/material";
import { SEARCH_OPTIONS } from "@/utils/constants";

interface SearchTypeRadioGroupProps {
  searchType: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const SearchTypeRadioGroup = ({ searchType, onChange }: SearchTypeRadioGroupProps) => {
  return (
    <FormControl component="fieldset">
      <RadioGroup row value={searchType} onChange={onChange} sx={{ gap: 3 }}>
        <FormControlLabel value={SEARCH_OPTIONS.STATE} control={<Radio sx={{ color: "white" }} />} label={<Typography sx={{ color: "white" }}>States</Typography>} />
        <FormControlLabel
          value={SEARCH_OPTIONS.AREA_CODE}
          control={<Radio sx={{ color: "white" }} />}
          label={<Typography sx={{ color: "white" }}>Area code</Typography>}
        />
        <FormControlLabel
          value={SEARCH_OPTIONS.TOLL_FREE}
          control={<Radio sx={{ color: "white" }} />}
          label={<Typography sx={{ color: "white" }}>Toll-free</Typography>}
        />
      </RadioGroup>
    </FormControl>
  );
};

export default SearchTypeRadioGroup;
