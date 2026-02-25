/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import colors from "@/styles/Colors";
import DoneIcon from "@mui/icons-material/Done";
import ArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import {
  Table as MuiTable,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  TableHead,
  Paper,
  Box,
  TablePagination,
  Button,
  Typography,
  Checkbox,
  IconButton,
  Switch
} from "@mui/material";
import {
  // GET_PHONE_NUMBERS_ROUTE,
  PHONE_NUMBER_STATUS_OPTIONS,
  PHONE_TABLE_COLUMNS
  // TO_API_STATUS,
  // UPDATE_PHONE_NUMBERS_ROUTE
} from "@/utils/constants";
import CustomPopover from "@/components/CustomPopover";
import {
  PhoneNumberRow
  //  REQUEST_TYPES
} from "@/utils/types";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
// import useCall from "@/hooks/useCall";
// import Loader from "@/components/Loader";
import CustomSnackbar from "@/components/CustomSnackbar";
import {
  // useAppDispatch,
  useAppSelector
} from "@/redux/hooks";
// import { phoneNumberMapper } from "@/utils/functions";
// import { setPhoneNumbers } from "@/redux/reducer/twilioSubaccountSlice";
import Chip from "@/components/Chip";

const ROWS_PER_PAGE = 100;

const Table = () => {
  // const dispatch = useAppDispatch();
  const phoneNumbers = useAppSelector((s) => s.twilioSubaccountReducer.subaccount?.phoneNumbers ?? []);

  const [data, setData] = useState<PhoneNumberRow[]>([]);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activePhoneId, setActivePhoneId] = useState<string | null>(null);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");

  // const { loading: updateLoading, triggerPostRequest: putUpdate } = useCall(UPDATE_PHONE_NUMBERS_ROUTE, REQUEST_TYPES.PUT);
  // const { loading: fetchLoading, triggerPostRequest: getSubaccount } = useCall(GET_PHONE_NUMBERS_ROUTE, REQUEST_TYPES.GET);

  useEffect(() => {
    const sorted = [...phoneNumbers].sort((a, b) => (a.status === "default" ? -1 : b.status === "default" ? 1 : 0));
    setData(sorted);
    const maxPage = Math.max(0, Math.ceil(sorted.length / ROWS_PER_PAGE) - 1);
    setPage((p) => (p > maxPage ? maxPage : p));
  }, [phoneNumbers]);

  const pagedRows = useMemo(() => data.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE), [data, page]);
  const allPagedSelected = pagedRows.length > 0 && pagedRows.every((r) => selected.includes(r.id));

  const handleChangePage = (_: any, newPage: number) => setPage(newPage);

  const handleRowCheckbox = (rowId: string) => {
    setSelected((prev) => (prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]));
  };

  const handleSelectAll = () => {
    if (allPagedSelected) {
      setSelected((prev) => prev.filter((id) => !pagedRows.some((r) => r.id === id)));
    } else {
      const pageIds = pagedRows.map((r) => r.id);
      setSelected((prev) => [...prev, ...pageIds.filter((id) => !prev.includes(id))]);
    }
  };

  const handlePopoverOpen = (e: React.MouseEvent<HTMLElement>, phoneId: string) => {
    setAnchorEl(e.currentTarget);
    setActivePhoneId(phoneId);
  };
  const handlePopoverClose = () => {
    setAnchorEl(null);
    setActivePhoneId(null);
  };

  const handleStatusUpdate = async (newStatus: PhoneNumberRow["status"]) => {
    if (!activePhoneId) return;
    console.log(newStatus);
    setSnackbarMessage("");
    setSnackbarSeverity("success");
    handlePopoverClose();

    // const res = await putUpdate({
    //   phoneNumberId: activePhoneId,
    //   status: TO_API_STATUS[newStatus] ?? newStatus
    // });

    // if (res?.status === 200) {
    //   const refreshed = await getSubaccount();
    //   if (refreshed?.status === 200) {
    //     const apiPhoneNumbers = refreshed.data ?? [];
    //     const mapped: PhoneNumberRow[] = phoneNumberMapper(apiPhoneNumbers);
    //     dispatch(setPhoneNumbers(mapped));
    //     setSelected((prev) => prev.filter((id) => mapped.some((p) => p.id === id)));

    //     setSnackbarSeverity("success");
    //     setSnackbarMessage(`Successfully ${newStatus === "deleted" ? "deleted" : "updated"} number status!`);
    //     setSnackbarOpen(true);
    //   } else {
    //     setSnackbarSeverity("error");
    //     setSnackbarMessage(refreshed?.message || "Updated, but failed to refresh numbers from server.");
    //     setSnackbarOpen(true);
    //   }
    // } else {
    //   setSnackbarSeverity("error");
    //   setSnackbarMessage(res?.message || "An error occurred while updating the status.");
    //   setSnackbarOpen(true);
    // }
  };

  const handleCompanyNumberToggle = (phoneId: string, isCompany: boolean) => {
    setData((prev) => prev.map((p) => (p.id === phoneId ? { ...p, isCompanyNumber: isCompany } : p)));
  };

  const formatStatus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <Paper elevation={0} sx={{ width: "100%", background: "transparent" }}>
      {/* {updateLoading || (fetchLoading && <Loader />)} */}
      <Box
        sx={{
          display: "flex",
          justifyContent: pagedRows.length > 0 ? "space-between" : "flex-end",
          alignItems: "center",
          pb: 2,
          mb: 2
        }}
      >
        {pagedRows.length > 0 && (
          <>
            <Button
              variant={allPagedSelected ? "contained" : "text"}
              startIcon={<DoneIcon />}
              sx={{
                "&.MuiButton-root": {
                  fontSize: "16px",
                  fontWeight: "400",
                  height: "30px",
                  width: "100px",
                  minWidth: "10px",
                  color: colors.White,
                  backgroundColor: allPagedSelected ? colors.MajorelleBlue : "transparent",
                  transition: "background-color 0.2s"
                }
              }}
              onClick={handleSelectAll}
            >
              All
            </Button>
            <Typography variant="h6" sx={{ fontSize: "16px", fontWeight: "400", color: colors.White }}>
              {selected.length} selected
            </Typography>
          </>
        )}

        <TablePagination
          component="div"
          count={data.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={ROWS_PER_PAGE}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
          labelRowsPerPage=""
          sx={{ color: colors.White }}
        />
      </Box>

      <TableContainer>
        <MuiTable>
          <TableHead>
            <TableRow sx={{ borderBottom: `1px solid ${colors.Charcoal}` }}>
              <TableCell sx={{ color: colors.White, fontWeight: 600, borderBottom: "none" }} />
              {PHONE_TABLE_COLUMNS.map((column, index) => (
                <TableCell
                  key={index}
                  sx={{
                    color: colors.White,
                    fontWeight: 600,
                    fontSize: 16,
                    borderBottom: "none",
                    textAlign: "center",
                    verticalAlign: "middle"
                  }}
                >
                  {column}
                </TableCell>
              ))}
              <TableCell sx={{ color: colors.White, fontWeight: 600, borderBottom: "none" }} />
            </TableRow>
          </TableHead>
          <TableBody
            sx={{
              "& .MuiTableCell-root": {
                verticalAlign: "middle"
              }
            }}
          >
            {pagedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6, color: colors.White, border: "none" }}>
                  <Typography variant="h6" sx={{ fontWeight: 400 }}>
                    No phone numbers to display.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              pagedRows.map((row, idx) => (
                <TableRow
                  key={row.id}
                  sx={{
                    borderBottom: `1px solid ${colors.Charcoal}`,
                    backgroundColor: row.status === "default" ? "rgba(124, 58, 237, 0.1)" : "transparent"
                  }}
                >
                  <TableCell padding="checkbox" sx={{ borderBottom: "none" }}>
                    {idx !== 0 && (
                      <Checkbox
                        sx={{
                          color: colors.White,
                          "&.Mui-checked": {
                            color: colors.MajorelleBlue
                          }
                        }}
                        checked={selected.includes(row.id)}
                        onChange={() => handleRowCheckbox(row.id)}
                      />
                    )}
                  </TableCell>

                  <TableCell sx={{ color: colors.White, borderBottom: "none", textAlign: "center", verticalAlign: "middle" }}>
                    <Typography sx={{ fontWeight: row.status === "default" ? 600 : 400 }}>{row.phoneNumber}</Typography>
                  </TableCell>

                  <TableCell sx={{ color: colors.White, borderBottom: "none", textAlign: "center", verticalAlign: "middle" }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {row.smsEnabled ? (
                        <>
                          <CheckIcon sx={{ color: colors.Success, marginRight: "4px" }} />
                          <Typography sx={{ color: colors.Success, fontWeight: 500 }}>Yes</Typography>
                        </>
                      ) : (
                        <>
                          <CloseIcon sx={{ color: colors.Error, marginRight: "4px" }} />
                          <Typography sx={{ color: colors.Error, fontWeight: 500 }}>No</Typography>
                        </>
                      )}
                    </Box>
                  </TableCell>

                  <TableCell sx={{ color: colors.White, borderBottom: "none", textAlign: "center", verticalAlign: "middle" }}>{row.state || "Toll free"}</TableCell>
                  <TableCell sx={{ color: colors.White, borderBottom: "none", textAlign: "center", verticalAlign: "middle" }}>
                    {new Date(row.nextRenewalDate).toLocaleDateString()}
                  </TableCell>

                  <TableCell
                    sx={{ borderBottom: "none", textAlign: "center", verticalAlign: "middle", display: "flex", alignItems: "center", justifyContent: "center", gap: 1 }}
                  >
                    <b>{formatStatus(row.status)}</b>
                    {row.status === "default" && <Chip label="AI" backgroundColor={colors.MajorelleBlue} textColor={colors.White} showDeleteIcon={false} />}
                  </TableCell>
                  <TableCell sx={{ borderBottom: "none", textAlign: "center", verticalAlign: "middle" }}>
                    <Switch
                      checked={row.isCompanyNumber}
                      onChange={() => handleCompanyNumberToggle(row.id, !row.isCompanyNumber)}
                      sx={{
                        "&.Mui-checked": {
                          color: colors.MajorelleBlue
                        }
                      }}
                    />
                  </TableCell>

                  <TableCell sx={{ borderBottom: "none" }}>
                    {idx !== 0 && (
                      <IconButton
                        onClick={(e) => handlePopoverOpen(e, row.id)}
                        sx={{
                          background: colors.MajorelleBlue,
                          color: colors.White,
                          boxShadow: 2,
                          padding: 1,
                          "&:hover": {
                            backgroundColor: colors.MajorelleBlue,
                            boxShadow: 3
                          }
                        }}
                      >
                        <ArrowDownIcon fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </MuiTable>
      </TableContainer>

      {activePhoneId && (
        <CustomPopover
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handlePopoverClose}
          actions={PHONE_NUMBER_STATUS_OPTIONS.map((option) => {
            const currentPhone = data.find((phone) => phone.id === activePhoneId);
            return {
              label: option.label,
              onClick: () => handleStatusUpdate(option.value as PhoneNumberRow["status"]),
              selected: currentPhone?.status === option.value,
              danger: option.value === "deleted"
            };
          })}
          anchorOrigin={{ vertical: "center", horizontal: "right" }}
          transformOrigin={{ vertical: "center", horizontal: "left" }}
        />
      )}
      <CustomSnackbar open={snackbarOpen} onClose={() => setSnackbarOpen(false)} message={snackbarMessage} severity={snackbarSeverity} />
    </Paper>
  );
};

export default Table;
