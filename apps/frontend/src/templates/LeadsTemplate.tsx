"use client";
import Papa from "papaparse";
import colors from "@/styles/Colors";
import useLeads from "@/hooks/useLead";
import { leadsReverseMapper } from "@/utils/functions";
import { BULK_CREATE_LEAD_ROUTE } from "@/utils/constants";
import useCall from "@/hooks/useCall";
import { REQUEST_TYPES } from "@/utils/types";
import Modal from "@/components/Modal/Modal";
import AddIcon from "@mui/icons-material/Add";
import { useAppSelector } from "@/redux/hooks";
import Sidebar from "@/components/Dashboard/Sidebar";
import DialerSidebar from "@/components/DialerSidebar";
import FilterSidebar from "@/components/FilterSidebar";
import FilterIcon from "@mui/icons-material/FilterAlt";
import LeadsTable from "@/components/Table/LeadsTable/Table";
import CreateLeadForm from "@/components/CreateLeadForm";
import MenuIcon from "@mui/icons-material/MoreVertSharp";
import React, { useEffect, useRef, useState } from "react";
import PhoneIcon from "@mui/icons-material/LocalPhoneSharp";
import AttachIcon from "@mui/icons-material/AttachFileSharp";
import CloudIcon from "@mui/icons-material/CloudDownloadSharp";
import { People } from "@mui/icons-material";
import DownIcon from "@mui/icons-material/KeyboardArrowDownSharp";
import { Box, Button, Typography, Paper, IconButton } from "@mui/material";
// import useCall from "@/hooks/useCall";
// import { REQUEST_TYPES } from "@/utils/types";
// import { PROCESS_LEAD_ROUTE } from "@/utils/constants";
// import SchedulerSidebar from "@/components/SchedulerSidebar";
// import ScheduleIcon from "@mui/icons-material/Schedule";

const Leads = () => {
  const [open, setOpen] = useState(false);
  const [dialerOpen, setDialerOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  // const [schedulerOpen, setSchedulerOpen] = useState(false);
  // const [selectedLeadId, setSelectedLeadId] = useState("");
  // const [scheduledTime, setScheduledTime] = useState("");
  const [dialerPhoneNumber, setDialerPhoneNumber] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const user = useAppSelector((state) => state.authReducer.user);

  const { control, tableData, loading, pagination, onSearch, onReset, fetchLeads, handlePageChange } = useLeads();
  const { triggerPostRequest: triggerBulkCreateLeads, loading: bulkCreateLoading } = useCall(BULK_CREATE_LEAD_ROUTE, REQUEST_TYPES.POST);
  // const { loading: processLoading, triggerPostRequest } = useCall(PROCESS_LEAD_ROUTE, REQUEST_TYPES.POST);

  const handleUploadCSVClick = () => {
    fileInputRef.current?.click();
  };

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const handleCSVFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (results: any) => {
          const csvLeadTableRows = results.data.map((row: any) => ({
            agentId: null,
            status: "New",
            lastSmsSent: null,
            lastCalled: null,
            numberOfCalls: 0,
            initialDetails: {
              fullName: row.fullName || "",
              phone: row.phone || "",
              email: row.email || "",
              address1: row.street || "",
              address2: row.city && row.state && row.zip ? `${row.city}, ${row.state} ${row.zip}` : row.city && row.state ? `${row.city}, ${row.state}` : row.city || "",
              birthday: row.birthday || "",
              quote: row.quote || "Not set",
              localTime: ""
            },
            note: row.notes || "",
            tagsDetails: {
              customFields: {},
              dispositions: []
            },
            extraDetails: {
              receivedOn: new Date().toISOString(),
              title: "",
              transferredAt: "",
              saleAmount: row.saleAmount || "Not set",
              commission: row.commission || "Not set",
              costForLead: row.costForLead || "Not set",
              status: false,
              transferred: false
            },
            scheduleTime: ""
          }));

          const backendFormatData = leadsReverseMapper(csvLeadTableRows);

          try {
            const response = await triggerBulkCreateLeads({
              leads: backendFormatData
            });

            if (response?.data) {
              fetchLeads();
            }
          } catch (error) {
            console.error("Error uploading CSV:", error);
          }
        },
        error: (err: any) => {
          alert("CSV parsing failed: " + err.message);
        }
      });
      event.target.value = "";
    }
  };

  const handleGenerateCSV = () => {
    const templateRows = tableData.map((row) => ({
      fullName: row.initialDetails.fullName,
      phone: row.initialDetails.phone,
      email: row.initialDetails.email,
      street: row.initialDetails.address1,
      city: row.initialDetails.address2?.split(",")[0]?.trim() || "",
      state: row.initialDetails.address2?.split(",")[1]?.trim().split(" ")[0] || "",
      zip: row.initialDetails.address2?.split(",")[1]?.trim().split(" ")[1] || "",
      birthday: row.initialDetails.birthday,
      notes: row.note,
      quote: row.initialDetails.quote === "Not set" ? "" : row.initialDetails.quote,
      saleAmount: row.extraDetails.saleAmount === "Not set" ? "" : row.extraDetails.saleAmount,
      commission: row.extraDetails.commission === "Not set" ? "" : row.extraDetails.commission,
      costForLead: row.extraDetails.costForLead === "Not set" ? "" : row.extraDetails.costForLead
    }));

    const csv = Papa.unparse(templateRows);

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "leads_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCallClick = (phone: string) => {
    setDialerPhoneNumber(phone);
    setDialerOpen(true);
  };

  // const handleStartAICalls = async () => {
  //   try {
  //     await triggerPostRequest({});
  //   } catch (error) {
  //     console.error("Error scheduling AI call:", error);
  //   }
  // };

  // const handleScheduleClick = (id: string, time: string) => {
  //   setSelectedLeadId(id);
  //   setScheduledTime(time)
  //   setSchedulerOpen(true);
  // };

  useEffect(() => {
    fetchLeads();
  }, []);

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden", position: "relative" }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          display: "flex",
          flexDirection: "column",
          gap: 2
        }}
      >
        {/* Leads header */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton sx={{ color: colors.White, backgroundColor: colors.MajorelleBlue }}>
              <People fontSize="small" />
            </IconButton>
            <Typography variant="h6">Leads</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Button variant="text" startIcon={<PhoneIcon />} endIcon={<DownIcon />} sx={{ "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px" } }}>
              Accepting
            </Button>
            <Button
              variant="contained"
              startIcon={<MenuIcon />}
              sx={{
                "&.MuiButton-root": {
                  color: colors.White,
                  backgroundColor: colors.MajorelleBlue,
                  fontSize: "16px",
                  fontWeight: "600",
                  height: "30px"
                }
              }}
            >
              Welcome, {user?.firstName.toUpperCase() || "User"}
            </Button>
          </Box>
        </Box>

        {/* Leads card */}
        <Paper square={false} elevation={0} sx={{ background: "transparent", color: colors.White, minHeight: "100px" }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", height: "60px" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Button variant="outlined" startIcon={<CloudIcon />} sx={{ "&.MuiButton-root": { fontSize: "16px", height: "30px" } }} onClick={handleGenerateCSV}>
                Generate CSV
              </Button>
              <input type="file" accept=".csv" ref={fileInputRef} style={{ display: "none" }} onChange={handleCSVFileChange} />
              <Button
                variant="outlined"
                startIcon={<AttachIcon />}
                disabled={bulkCreateLoading}
                sx={{ "&.MuiButton-root": { fontSize: "16px", height: "30px" } }}
                onClick={handleUploadCSVClick}
              >
                {bulkCreateLoading ? "Uploading..." : "Upload CSV File"}
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                sx={{
                  color: colors.White,
                  backgroundColor: colors.MajorelleBlue,
                  "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px" }
                }}
                onClick={() => setOpen(true)}
              >
                Create Lead
              </Button>
            </Box>
          </Box>

          {/* Leads List */}
          <Box sx={{ padding: "20px 0px", display: "flex", flexDirection: "column", gap: 2, borderTop: `0.5px solid ${colors.Charcoal}` }}>
            <Box sx={{ alignSelf: "flex-end", display: "flex", gap: 1, alignItems: "center" }}>
              {/* <Button
                startIcon={<ScheduleIcon fontSize="small" />}
                variant="contained"
                sx={{
                  color: colors.White,
                  backgroundColor: colors.MajorelleBlue,
                  "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px", width: "180px", minWidth: "0px" }
                }}
                onClick={handleStartAICalls}
              >
                Start AI Agent
              </Button> */}
              <Button
                variant="contained"
                sx={{
                  color: colors.White,
                  backgroundColor: colors.MajorelleBlue,
                  "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px", width: "150px", minWidth: "0px" }
                }}
                onClick={() => setDialerOpen(true)}
              >
                Start Dialing
              </Button>
              <IconButton
                sx={{
                  color: colors.White,
                  backgroundColor: colors.MajorelleBlue,
                  "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px", width: "150px", minWidth: "0px" },
                  ":hover": { backgroundColor: colors.MajorelleBlue }
                }}
                onClick={() => setFilterOpen(true)}
              >
                <FilterIcon />
              </IconButton>
            </Box>
            <LeadsTable
              data={tableData}
              loading={loading}
              pagination={pagination}
              fetchLeads={fetchLeads}
              handlePageChange={handlePageChange}
              onCallClick={handleCallClick}
              // onScheduleClick={handleScheduleClick}
            />
          </Box>
        </Paper>
      </Box>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Lead">
        <CreateLeadForm setOpen={setOpen} onLeadCreated={fetchLeads} />
      </Modal>

      <DialerSidebar open={dialerOpen} onClose={() => setDialerOpen(false)} phoneNumber={dialerPhoneNumber} />
      <FilterSidebar open={filterOpen} onClose={setFilterOpen} control={control} onSearch={onSearch} onReset={onReset} />
      {/* <SchedulerSidebar open={schedulerOpen} onClose={setSchedulerOpen} leadId={selectedLeadId} scheduledTime={scheduledTime} refetch={fetchLeads} /> */}
    </Box>
  );
};

export default Leads;
