import {Box, Paper, Skeleton} from "@mui/material";

const PageSkeleton = ({width, height, selectedColorPalette}) => {
    return (
        <Paper
            sx={{
                border: `2px solid ${selectedColorPalette?.primary}`,
                height: 'calc(100vh - 250px)',
                padding: '10px',
                display: 'flex',
                flexDirection: 'column', // stack vertically
                gap: 2, // spacing between rows
            }}
        >
            <Skeleton variant="rounded" width="100%" height="100px"/>
            <Box sx={{display: 'flex', gap: 2}}>
                <Skeleton variant="rounded" width="50%" height="100px"/>
                <Skeleton variant="rounded" width="50%" height="100px"/>
            </Box>
            <Skeleton variant="rounded" width="100%" height="100%"/>
        </Paper>

    )
}

export default PageSkeleton