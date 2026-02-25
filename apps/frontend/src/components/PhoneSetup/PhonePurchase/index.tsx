import { Box, Button, Paper, Typography } from "@mui/material";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { FORM_CONTENT, GET_PURCHASE_NUMBER_ROUTE, SEARCH_OPTIONS } from "@/utils/constants";
import SearchTypeRadioGroup from "./SearchTypeRadioGroup";
import StatesSelection from "./StatesSelection";
import AreaCodeInput from "./AreaCodeInput";
import TollFreeInput from "./TollFreeInput";
import AgreementCheckbox from "./AgreementCheckbox";
import FAQSection from "./FAQSection";
import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import { REQUEST_TYPES } from "@/utils/types";
import CustomSnackbar from "@/components/CustomSnackbar";
import Loader from "@/components/Loader";
import { phoneNumberMapper } from "@/utils/functions";
import { setSubAccount } from "@/redux/reducer/twilioSubaccountSlice";
import { useDispatch } from "react-redux";

interface FormData {
  searchType: string;
  selectedStates: string[];
  stateQuantities: { [key: string]: string };
  areaCode: string;
  tollFreeNumber: string;
  agreedToTerms: boolean;
}

const PhonePurchase = () => {
  const dispatch = useDispatch();
  const [searchType, setSearchType] = useState(SEARCH_OPTIONS.STATE);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");

  const { control, handleSubmit, reset, watch, setValue } = useForm<FormData>({
    defaultValues: {
      searchType: SEARCH_OPTIONS.STATE,
      selectedStates: [],
      stateQuantities: {},
      areaCode: "",
      tollFreeNumber: "",
      agreedToTerms: false
    }
  });

  const watchedValues = watch();
  const { selectedStates, stateQuantities, areaCode, agreedToTerms } = watchedValues;

  const { loading, triggerPostRequest } = useCall<{ success: boolean }>(GET_PURCHASE_NUMBER_ROUTE, REQUEST_TYPES.POST);

  useEffect(() => {
    if (searchType === SEARCH_OPTIONS.STATE) {
      const newQuantities: { [key: string]: string } = {};

      selectedStates.forEach((state) => {
        newQuantities[state] = stateQuantities[state] || "1";
      });

      const currentKeys = Object.keys(stateQuantities);
      const newKeys = Object.keys(newQuantities);

      if (currentKeys.length !== newKeys.length || !currentKeys.every((key) => newKeys.includes(key))) {
        setValue("stateQuantities", newQuantities, { shouldValidate: true, shouldDirty: true });
      }
    }
  }, [selectedStates, searchType, setValue, stateQuantities]);

  const handleSearchTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newSearchType = event.target.value;
    setSearchType(newSearchType);

    reset({
      searchType: newSearchType,
      selectedStates: [],
      stateQuantities: {},
      areaCode: "",
      tollFreeNumber: "",
      agreedToTerms: false
    });
  };

  const onSubmit = async (data: FormData) => {
    const requestBody: Record<string, unknown> = { mode: data.searchType };

    if (searchType === SEARCH_OPTIONS.STATE) {
      requestBody["states"] = selectedStates.map((state) => ({
        state,
        quantity: Number(stateQuantities[state]) || 1
      }));
    } else if (searchType === SEARCH_OPTIONS.AREA_CODE) {
      requestBody["areaCode"] = data.areaCode;
    } else if (searchType === SEARCH_OPTIONS.TOLL_FREE) {
      requestBody["tollFreePrefix"] = data.tollFreeNumber;
    }

    const response = await triggerPostRequest(requestBody);
    if (response?.status === 201) {
      setSnackbarSeverity("success");
      setSnackbarMessage("Phone number purchased successfully!");
      setSnackbarOpen(true);
      const subaccount = response?.data;

      const mappedSubaccount = subaccount
        ? {
            ...subaccount,
            phoneNumbers: phoneNumberMapper(subaccount.phoneNumbers)
          }
        : null;
      dispatch(setSubAccount(mappedSubaccount));
      reset({
        searchType: SEARCH_OPTIONS.STATE,
        selectedStates: [],
        stateQuantities: {},
        areaCode: "",
        tollFreeNumber: "",
        agreedToTerms: false
      });
    } else {
      setSnackbarSeverity("error");
      setSnackbarMessage(response?.message || "An error occurred during the purchase.");
      setSnackbarOpen(true);
    }
  };

  const isFormValid = () => {
    if (!agreedToTerms) return false;

    switch (searchType) {
      case SEARCH_OPTIONS.STATE:
        return selectedStates.length > 0;
      case SEARCH_OPTIONS.AREA_CODE:
        return areaCode.trim().length > 0;
      case SEARCH_OPTIONS.TOLL_FREE:
        return true;
      default:
        return false;
    }
  };

  const calculateAmount = () => {
    switch (searchType) {
      case SEARCH_OPTIONS.TOLL_FREE:
        return "10";
      case SEARCH_OPTIONS.AREA_CODE:
        return "1";
      case SEARCH_OPTIONS.STATE:
        return selectedStates.length > 0 ? `${selectedStates.length}` : "0";
      default:
        return "0";
    }
  };

  return (
    <Paper
      square={false}
      elevation={2}
      sx={{
        background: "transparent",
        color: colors.White,
        padding: "32px 24px 24px"
      }}
    >
      <Typography fontWeight={600} fontSize={22}>
        Purchase Phone Number
      </Typography>
      {loading && <Loader />}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ display: "flex", gap: 3, mt: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Typography
              sx={{
                fontSize: 16,
                fontWeight: 600,
                mb: 2,
                color: colors.White
              }}
            >
              {FORM_CONTENT.searchTitle}
            </Typography>
            <SearchTypeRadioGroup searchType={searchType} onChange={handleSearchTypeChange} />

            {searchType === SEARCH_OPTIONS.STATE && (
              <StatesSelection selectedStates={selectedStates} control={control} stateQuantities={stateQuantities} setValue={setValue} />
            )}

            {searchType === SEARCH_OPTIONS.AREA_CODE && <AreaCodeInput control={control} />}
            {searchType === SEARCH_OPTIONS.TOLL_FREE && <TollFreeInput control={control} />}

            {(searchType === SEARCH_OPTIONS.TOLL_FREE || searchType === SEARCH_OPTIONS.AREA_CODE || selectedStates.length > 0) && (
              <AgreementCheckbox control={control} amount={calculateAmount()} name="agreedToTerms" />
            )}

            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4 }}>
              <Button
                type="submit"
                variant="contained"
                disabled={!isFormValid()}
                sx={{
                  backgroundColor: colors.MajorelleBlue,
                  color: "white",
                  fontWeight: 600,
                  px: 4,
                  py: 1,
                  "&:hover": {
                    backgroundColor: colors.MajorelleBlue
                  },
                  "&.Mui-disabled": {
                    opacity: 0.6,
                    color: "white",
                    borderColor: "white",
                    backgroundColor: "rgba(255,255,255,0.10)",
                    cursor: "not-allowed"
                  }
                }}
              >
                Purchase
              </Button>
            </Box>
          </Box>

          <FAQSection />
        </Box>
      </form>
      <CustomSnackbar open={snackbarOpen} onClose={() => setSnackbarOpen(false)} message={snackbarMessage} severity={snackbarSeverity} />
    </Paper>
  );
};

export default PhonePurchase;
