import colors from "@/styles/Colors";
import { leadData } from "@/utils/constants";
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";

const LeadsQueue = () => (
  <Card
    sx={{
      backgroundColor: "#1a1b3e",
      color: "#fff",
      borderRadius: 3,
      minHeight: 400,
    }}>
    <CardContent sx={{ p: 3 }}>
      <Typography
        variant="h6"
        sx={{ fontWeight: "bold", mb: 3 }}>
        Your Lead Queue
      </Typography>
      <List>
        {leadData.map((lead, index) => (
          <ListItem
            key={index}
            sx={{
              mb: 2,
              p: 0,
              borderBottom:
                index < leadData.length - 1 ? `1px solid ${colors.Charcoal}` : "none",
              pb: 2,
            }}>
            <ListItemText
              primary={
                <Typography
                  variant="h6"
                  sx={{ fontWeight: "bold" }}>
                  {lead.name}
                </Typography>
              }
              secondary={
                <Typography
                  variant="body2"
                  sx={{ color: "#9CA3AF" }}>
                  {lead.location}
                </Typography>
              }
            />
          </ListItem>
        ))}
      </List>
    </CardContent>
  </Card>
);

export default LeadsQueue;
