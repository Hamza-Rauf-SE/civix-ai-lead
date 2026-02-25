"use client";
import Image from "next/image";
import { useState } from "react";
import colors from "@/styles/Colors";
import { menuItems } from "@/utils/constants";
import { useAppSelector } from "@/redux/hooks";
import { Logo } from "../../../../public/images";
import MenuIcon from "@mui/icons-material/MoreVertSharp";
import { useRouter, usePathname } from "next/navigation";
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Popover, Typography } from "@mui/material";

const Sidebar = () => {
  const user = useAppSelector((state) => state.authReducer.user);
  const userName = `${user.firstName} ${user.lastName}`;
  const userInitial = userName.charAt(0).toUpperCase();

  const router = useRouter();
  const pathname = usePathname();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSignOut = () => {
    router.push("/login");
  };

  const handleSidebarItemClick = (route: string) => {
    router.push(route);
  };

  const open = Boolean(anchorEl);
  const id = open ? "simple-popover" : undefined;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 280,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 280,
          boxSizing: "border-box",
          backgroundColor: "transparent",
          color: colors.White,
          border: "none"
        },
        "& .MuiPaper-root": {
          borderRight: `0.5px solid ${colors.Charcoal}`
        }
      }}
    >
      <Box sx={{ p: 3, flexGrow: 1, display: "flex", flexDirection: "column" }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
          <Image src={Logo.src} height={100} width={220} alt="Civix" />
        </Box>

        <List sx={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
          {menuItems.map((item) => {
            const isActive = pathname === item.route;
            return (
              <ListItem
                key={item.text}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  "&.MuiListItem-root": {
                    cursor: "pointer",
                    color: isActive ? colors.White : colors.lightPurple,
                    background: isActive ? colors.RichBlack : "transparent",
                    "&:hover": {
                      background: colors.RichBlack
                    }
                  }
                }}
                onClick={() => handleSidebarItemClick(item.route)}
              >
                <ListItemIcon sx={{ color: isActive ? colors.White : colors.lightPurple, minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItem>
            );
          })}
          <ListItem
            sx={{
              borderRadius: 2,
              mb: 0.5,
              marginTop: "auto",
              "&.MuiListItem-root": {
                background: "transparent"
              }
            }}
          >
            <Box
              sx={{
                width: 24,
                height: 24,
                background: colors.Black,
                borderRadius: "50%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                marginRight: "16px"
              }}
            >
              <Typography sx={{ color: colors.White, fontSize: 14, fontWeight: "bold" }}>{userInitial}</Typography>
            </Box>
            <ListItemText primary={userName} />
            <Box sx={{ cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={handleClick}>
              <MenuIcon />
            </Box>
          </ListItem>
        </List>
        <Popover
          id={id}
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{
            vertical: "top",
            horizontal: "right"
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right"
          }}
          sx={{
            "& .MuiPaper-root": {
              background: colors.RichBlack,
              borderRadius: "16px"
            }
          }}
        >
          <Box
            sx={{ width: "232px", padding: "8px 16px", cursor: "pointer", background: colors.RichBlack, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={handleSignOut}
          >
            <Typography variant="body1" sx={{ color: colors.White }}>
              Sign out
            </Typography>
          </Box>
        </Popover>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
