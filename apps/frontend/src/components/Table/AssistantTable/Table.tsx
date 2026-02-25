/* eslint-disable @typescript-eslint/no-explicit-any */
import Loader from "@/components/Loader";
import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CustomDialog from "@/components/CustomDialog";
import { useEffect, useMemo, useRef, useState } from "react";
import { AgentAI, AssistantTableRow, REQUEST_TYPES } from "@/utils/types";
import { DELETE_AGENT_ROUTE, headerMapping } from "@/utils/constants";
import { Paper, Box, TablePagination, Typography, TableContainer, Table as MuiTable, TableBody, TableRow, TableCell, IconButton } from "@mui/material";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import AssistantForm, { AssistantFormRef } from "@/components/AssistantsSetup/AssistantForm";
import { removeAgent } from "@/redux/reducer/aiAgents";

const ROWS_PER_PAGE = 10;

const headerCellStyles = {
  color: colors.White,
  fontWeight: "bold",
  backgroundColor: colors.YankeesBlue,
  padding: "10px"
};

const Table = () => {
  const dispatch = useAppDispatch();
  const agents = useAppSelector((state) => state.aiAgentsReducer.agents ?? []);
  const [data, setData] = useState<any[]>([]);

  const [page, setPage] = useState(0);
  const [editDialog, setEditDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<AgentAI | null>(null);

  const formRef = useRef<AssistantFormRef>(null);

  const { triggerPostRequest: triggerDeleteAgent, loading: deleting } = useCall(DELETE_AGENT_ROUTE, REQUEST_TYPES.DELETE);
  const pagedRows = useMemo(() => data.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE), [data, page]);

  const handleChangePage = (_: any, newPage: number) => setPage(newPage);

  const handleDelete = (id: string) => {
    setSelectedRowId(id);
    setDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedRowId) {
      const fullUrl = `${DELETE_AGENT_ROUTE}/${selectedRowId}`;
      const deleted = await triggerDeleteAgent(undefined, fullUrl);
      if (deleted) {
        dispatch(removeAgent(selectedRowId));
      } else {
        console.error("Failed to delete agent.");
      }
      setDeleteDialog(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialog(false);
  };

  const handleEdit = (row: AgentAI) => {
    setSelectedAgent(row);
    setEditDialog(true);
  };

  const handleEditClose = () => {
    setEditDialog(false);
    setSelectedAgent(null);
  };

  const handleConfirmEdit = async () => {
    if (formRef.current) {
      await formRef.current.submitForm();
      handleEditClose();
    }
  };

  useEffect(() => {
    setData(agents);
  }, [agents]);

  return (
    <Paper elevation={0} sx={{ width: "100%", background: "transparent" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography fontWeight={600} fontSize={22}>
          Existing AI Assistants
        </Typography>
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
      <TableContainer sx={{ overflow: "scroll", maxHeight: "calc(100vh - 275px)" }}>
        {deleting ? (
          <Loader />
        ) : (
          <MuiTable>
            <thead>
              <TableRow>
                {Object.keys(headerMapping).map((key) => {
                  if (key !== "id") {
                    return (
                      <TableCell sx={headerCellStyles} key={key}>
                        {headerMapping[key as keyof AssistantTableRow]}
                      </TableCell>
                    );
                  }
                  return null;
                })}
                <TableCell sx={headerCellStyles}>Actions</TableCell>
              </TableRow>
            </thead>
            <TableBody
              sx={{
                "& .MuiTableCell-root": {
                  verticalAlign: "top"
                }
              }}
            >
              {pagedRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} align="center" sx={{ py: 6, color: colors.White, border: "none" }}>
                    <Typography variant="h6" sx={{ fontWeight: 400 }}>
                      No agents to display. Register a new agent to get started.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                pagedRows.map((row) => {
                  return (
                    <TableRow key={row.id} sx={{ borderBottom: `1px solid ${colors.Charcoal}` }}>
                      {Object.keys(headerMapping).map((key) => {
                        if (key !== "id") {
                          return (
                            <TableCell sx={{ borderBottom: "none" }} key={key}>
                              {key === "isRecording" ? (row[key as keyof AssistantTableRow] ? "Yes" : "No") : row[key as keyof AssistantTableRow]}
                            </TableCell>
                          );
                        }
                        return null;
                      })}
                      <TableCell sx={{ borderBottom: "none" }}>
                        <IconButton sx={{ color: colors.White }} onClick={() => handleEdit(row)}>
                          <EditIcon />
                        </IconButton>

                        <IconButton sx={{ color: colors.White }} onClick={() => handleDelete(row.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </MuiTable>
        )}
      </TableContainer>
      <CustomDialog
        open={deleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        confirmButtonLabel="Delete"
        cancelButtonLabel="Cancel"
      >
        <Typography variant="body1">Are you sure you want to delete this agent?</Typography>
      </CustomDialog>
      <CustomDialog
        open={editDialog}
        onClose={handleEditClose}
        onConfirm={handleConfirmEdit}
        title="Edit Assistant"
        confirmButtonLabel="Save changes"
        cancelButtonLabel="Cancel"
        width="1000px"
      >
        {selectedAgent && <AssistantForm ref={formRef} mode="update" assistant={selectedAgent} collapsible={false} />}
      </CustomDialog>
    </Paper>
  );
};

export default Table;
