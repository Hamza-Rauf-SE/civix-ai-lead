/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { removeLead } from "@/redux/reducer/leads";
import Loader from "../../Loader";
import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import TagsCell from "./Cells/TagsCell";
import NoteCell from "./Cells/NoteCell";
import CustomPopover from "../../CustomPopover";
import DoneIcon from "@mui/icons-material/Done";
import LeadDetailCell from "./Cells/LeadDetailsCell";
import { DELETE_LEAD_ROUTE, UPDATE_LEAD_ROUTE, UPDATE_PIPELINE_ROUTE } from "@/utils/constants";
import ExtraDetailCell from "./Cells/ExtraDetailsCell";
import { LeadTableRow, REQUEST_TYPES } from "@/utils/types";
import ArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { Table as MuiTable, TableBody, TableCell, TableRow, TableContainer, Paper, Box, TablePagination, Button, Typography, Checkbox, IconButton } from "@mui/material";
import FloatingActionButton from "../../FloatingActionButton";
import PipelineSelectionPopover from "../../PipelineSelectionPopover";

interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface TableProps {
  data: LeadTableRow[];
  loading?: boolean;
  pagination: PaginationState;
  fetchLeads: () => void;
  handlePageChange: (page: number, pageSize?: number) => void;
  onCallClick?: (phone: string) => void;
  onScheduleClick?: (id: string, time: string) => void;
}

const Table = ({ data, loading, pagination, fetchLeads, handlePageChange, onCallClick, onScheduleClick }: TableProps) => {
  const dispatch = useAppDispatch();
  const [selected, setSelected] = useState<number[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [pipelinePopoverOpen, setPipelinePopoverOpen] = useState(false);
  const [pipelinePopoverAnchor, setPipelinePopoverAnchor] = useState<HTMLElement | null>(null);

  const allPagedSelected = data.length > 0 && selected.length === data.length;

  useEffect(() => {
    setSelected([]);
  }, [data]);

  const { triggerPostRequest: triggerDeleteLead, loading: deleting } = useCall(DELETE_LEAD_ROUTE, REQUEST_TYPES.DELETE);
  const { triggerPostRequest: triggerUpdateLead, loading: updating } = useCall(UPDATE_LEAD_ROUTE, REQUEST_TYPES.PUT);
  const { triggerPostRequest: triggerUpdatePipeline, loading: updatingPipeline } = useCall(UPDATE_PIPELINE_ROUTE, REQUEST_TYPES.PUT);

  const handleChangePage = (event: any, newPage: number) => {
    handlePageChange(newPage);
  };

  const handleRowCheckbox = (id: number) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((selectedId) => selectedId !== id) : [...prev, id]));
  };

  const handleSelectAll = () => {
    const selectableIds = data
      .map((row, index) => ({ index, isBlocked: row.status === "block" }))
      .filter(({ isBlocked }) => !isBlocked)
      .map(({ index }) => index);

    const allSelected = selectableIds.every((id) => selected.includes(id));

    if (allSelected) {
      setSelected((prev) => prev.filter((id) => !selectableIds.includes(id)));
    } else {
      setSelected((prev) => [...prev, ...selectableIds.filter((id) => !prev.includes(id))]);
    }
  };

  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>, leadId: string) => {
    setAnchorEl(event.currentTarget);
    setActiveLeadId(leadId);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
    setActiveLeadId(null);
  };

  const selectedLeadIds = selected.map((index) => data[index]?.id).filter(Boolean);

  const handleAssignToPipeline = async (pipelineId: string) => {
    try {
      await triggerUpdatePipeline({
        id: pipelineId,
        leadIds: selectedLeadIds
      });

      setSelected([]);
      fetchLeads();
    } catch (error) {
      console.error("Error assigning leads to pipeline:", error);
      throw error;
    }
  };

  const handlePipelinePopoverOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setPipelinePopoverAnchor(event.currentTarget);
    setPipelinePopoverOpen(true);
  };

  const handlePipelinePopoverClose = () => {
    setPipelinePopoverOpen(false);
    setPipelinePopoverAnchor(null);
  };

  const handleUpdateStatus = async (newStatus: string) => {
    await triggerUpdateLead({
      id: activeLeadId,
      leadStatus: newStatus
    });
    fetchLeads();
  };

  const handleDeleteLead = async () => {
    if (!activeLeadId) return;
    const fullUrl = `${DELETE_LEAD_ROUTE}/${activeLeadId}`;
    const deleted = await triggerDeleteLead(undefined, fullUrl);
    if (deleted) {
      dispatch(removeLead(activeLeadId));
      handlePopoverClose();
      fetchLeads();
    } else {
      console.error("Failed to delete lead.");
    }
  };

  return (
    <Paper elevation={0} sx={{ width: "100%", background: "transparent" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: data.length > 0 ? "space-between" : "flex-end",
          alignItems: "center",
          borderBottom: `0.5px solid ${colors.Charcoal}`
        }}
      >
        {data.length > 0 && (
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
            <Typography variant="h6" sx={{ fontSize: "16px", fontWeight: "400" }}>
              {selected.length} selected
            </Typography>
          </>
        )}

        <TablePagination
          component="div"
          count={pagination.total}
          page={pagination.page}
          onPageChange={handleChangePage}
          rowsPerPage={pagination.pageSize}
          rowsPerPageOptions={[10, 25, 50, 100]}
          onRowsPerPageChange={(event) => handlePageChange(0, parseInt(event.target.value, 10))}
          labelRowsPerPage=""
          sx={{
            "& .MuiTablePagination-select": {
              color: colors.White,
              border: `1px solid ${colors.White}`,
              borderRadius: "8px",
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.White
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.White
              },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.White
              },
              "& .MuiSelect-icon": {
                color: colors.White
              }
            }
          }}
        />
      </Box>
      <TableContainer sx={{ overflow: "scroll", maxHeight: "calc(100vh - 275px)" }}>
        {loading || deleting || updating || updatingPipeline ? (
          <Loader />
        ) : (
          <MuiTable>
            <TableBody
              sx={{
                "& .MuiTableCell-root": {
                  verticalAlign: "top"
                }
              }}
            >
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: colors.White, border: "none" }}>
                    <Typography variant="h6" sx={{ fontWeight: 400 }}>
                      No leads to display. Add a new lead to get started.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, idx) => {
                  const isBlocked = row.status === "block";
                  return (
                    <TableRow
                      key={idx}
                      sx={{
                        borderBottom: `1px solid ${colors.Charcoal}`
                      }}
                    >
                      <TableCell
                        padding="checkbox"
                        sx={{ paddingTop: "16px", borderBottom: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}
                      >
                        <Checkbox
                          sx={{
                            color: colors.White,
                            "&.Mui-disabled": { color: colors.White, opacity: 0.6 }
                          }}
                          color="primary"
                          checked={selected.includes(idx)}
                          onChange={() => handleRowCheckbox(idx)}
                          disabled={isBlocked}
                        />
                        <IconButton
                          onClick={(e) => handlePopoverOpen(e, row.id)}
                          sx={{
                            background: colors.MajorelleBlue,
                            color: colors.White,
                            boxShadow: 2,
                            padding: 0,
                            "&:hover": {
                              backgroundColor: colors.MajorelleBlue,
                              boxShadow: 3
                            }
                          }}
                        >
                          <ArrowDownIcon fontSize="large" />
                        </IconButton>
                      </TableCell>
                      <TableCell
                        sx={{
                          width: "250px",
                          whiteSpace: "nowrap",
                          borderBottom: "none"
                        }}
                      >
                        <LeadDetailCell initialDetails={row.initialDetails} rowId={row.id} fetchLeads={fetchLeads} isBlocked={isBlocked} />
                      </TableCell>
                      <TableCell
                        sx={{
                          borderBottom: "none",
                          display: "flex",
                          height: "100%"
                        }}
                      >
                        <NoteCell
                          agentId={row.agentId}
                          note={row.note}
                          phoneNumber={row.initialDetails.phone}
                          dispositionTags={row.tagsDetails.dispositions}
                          rowId={row.id}
                          scheduledTime={row.scheduleTime}
                          fetchLeads={fetchLeads}
                          onCallClick={onCallClick}
                          onScheduleClick={onScheduleClick}
                          isBlocked={isBlocked}
                        />
                      </TableCell>
                      <TableCell
                        sx={{
                          borderBottom: "none"
                        }}
                      >
                        <TagsCell tagsDetails={row.tagsDetails} rowId={row.id} fetchLeads={fetchLeads} isBlocked={isBlocked} />
                      </TableCell>
                      <TableCell
                        sx={{
                          borderBottom: "none"
                        }}
                      >
                        <ExtraDetailCell extraDetails={row.extraDetails} rowId={row.id} fetchLeads={fetchLeads} isBlocked={isBlocked} />
                      </TableCell>
                      {activeLeadId === row.id && (
                        <CustomPopover
                          anchorEl={anchorEl}
                          open={Boolean(anchorEl)}
                          onClose={handlePopoverClose}
                          actions={[
                            {
                              label: "Active",
                              onClick: () => handleUpdateStatus("active"),
                              selected: row.status === "active"
                            },
                            {
                              label: "Incomplete",
                              onClick: () => handleUpdateStatus("incomplete"),
                              selected: row.status === "incomplete"
                            },
                            {
                              label: "Block",
                              onClick: () => handleUpdateStatus("block"),
                              selected: isBlocked
                            },
                            {
                              label: "Delete Lead",
                              onClick: handleDeleteLead,
                              danger: true
                            }
                          ]}
                          anchorOrigin={{ vertical: "center", horizontal: "right" }}
                          transformOrigin={{ vertical: "center", horizontal: "left" }}
                        />
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </MuiTable>
        )}
      </TableContainer>

      <FloatingActionButton visible={selected.length > 0} selectedCount={selected.length} onButtonClick={handlePipelinePopoverOpen} />

      <PipelineSelectionPopover
        open={pipelinePopoverOpen}
        anchorEl={pipelinePopoverAnchor}
        onClose={handlePipelinePopoverClose}
        selectedLeadIds={selectedLeadIds}
        onPipelineSelect={handleAssignToPipeline}
      />
    </Paper>
  );
};

export default Table;
