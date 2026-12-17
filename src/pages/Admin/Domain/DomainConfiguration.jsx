import React, {useState} from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Container,
    Divider,
    Grid,
    List,
    ListItem,
    ListItemText,
    TextField,
    Typography
} from '@mui/material';
import Language from '@mui/icons-material/Language';
import {CheckCircle} from '@mui/icons-material';
import {useTheme} from "@mui/material/styles";


const DomainConfiguration = () => {
    const theme = useTheme();
    const [domain, setDomain] = useState('');
    const [validationStatus, setValidationStatus] = useState(null); // 'success' | 'error' | null
    const [isSaveDisabled, setIsSaveDisabled] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const userId = sessionStorage.getItem("userId");
    const connectedDomain = 'https://www.usernaem.lk';

    const handleDomainChange = (event) => {
        setDomain(event.target.value);
        setIsSaveDisabled(event.target.value.trim() === '');
    };

    const handleValidate = async () => {
        // if (domain.trim() !== '') {
        //     setIsLoading(true);
        //     try {
        //         const response = await validateDomain(domain, userId); // Call validateDomain API with the domain
        //         if (response.status === 200) {
        //             setValidationStatus('success');
        //             setIsSaveDisabled(false);
        //         } else {
        //             setValidationStatus('error');
        //         }
        //     } catch (error) {
        //         console.error('Error during domain validation:', error);
        //         setValidationStatus('error');
        //     } finally {
        //         setIsLoading(false); // End loading
        //     }
        // }
    };

    return (
        <Container
            sx={{
                minWidth: "100%",
                minHeight: "100%",
                padding: 0,
                paddingX: {xs: 2},
            }}
        >
            <Grid container spacing={2} sx={{pt: 3, pb: 3}}>
                <Grid item xs={12}>
                    <Box sx={{display: "flex", alignItems: "center", gap: 1}}>
                        <Language sx={{fontSize:28}}/>
                        <Typography variant="h5">Domain configuration</Typography>
                    </Box>
                </Grid>
            </Grid>
                <Card elevation={2}>
                    <CardContent sx={{p: {xs: 2, sm: 4}}}>
                        <Typography variant="h5" component="h2" sx={{mb: {xs: 2.5, sm: 4}, textAlign: 'center', fontWeight: 500}}>
                            Custom Domain Setup
                        </Typography>
                        <Box sx={{backgroundColor: '#f2f2f2', px: {xs: 2, sm: 3}, pt: 2, borderRadius: 2}}>

                            <Box sx={{mb: 4, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap'}}>
                                <Box sx={{display: 'flex', flexWrap: 'wrap', whiteSpace: {xs: 'normal', sm: 'nowrap'}, minWidth: '140px'}}>
                                    <Typography variant="body1" sx={{fontWeight: 500}}>
                                        Server IP Address
                                    </Typography>
                                    <Typography variant="body1"
                                                sx={{fontWeight: 700, color: theme.palette.primary.main, marginLeft: '1ch'}}>
                                        172.045.11.2
                                    </Typography>
                                </Box>
                            </Box>

                            <Box sx={{mb: 4}}>
                                <Typography variant="h6" sx={{mb: 2, fontWeight: 500}}>
                                    Instruction
                                </Typography>

                                <List>
                                    <ListItem sx={{px: 0, alignItems: 'flex-start'}}>
                                        <ListItemText
                                            primary="1. Access your DNS settings: You'll need to log in to your domain registrar's or hosting provider's control panel where your DNS settings are managed."
                                        />
                                    </ListItem>
                                    <ListItem sx={{px: 0, alignItems: 'flex-start'}}>
                                        <ListItemText
                                            primary='2. Locate the DNS record management area: This might be labeled "DNS records," "Advanced DNS settings," or something similar.'
                                        />
                                    </ListItem>
                                    <ListItem sx={{px: 0, alignItems: 'flex-start'}}>
                                        <ListItemText
                                            primary="3. Create a new A record: You'll typically see options to add or create a new DNS record."
                                        />
                                    </ListItem>
                                    <ListItem sx={{px: 0, alignItems: 'flex-start'}}>
                                        <ListItemText
                                            primary="4. Enter the details:"
                                        />
                                    </ListItem>
                                </List>

                                <Box sx={{ml: {xs: 1.5, sm: 4}, mb: 2}}>
                                    <Typography variant="body2" sx={{mb: 1}}>
                                        • <strong>Hostname/Name:</strong> This is where you specify the domain or
                                        subdomain.
                                        For the main domain (e.g., example.com), you might use "@" or leave it blank.
                                        For
                                        subdomains (e.g., www.example.com), you'd enter the subdomain prefix (e.g.,
                                        "www").
                                    </Typography>
                                    <Typography variant="body2" sx={{mb: 1}}>
                                        • <strong>IP Address:</strong> Enter the IPv4 address of the server hosting your
                                        website or service.
                                    </Typography>
                                    <Typography variant="body2" sx={{mb: 2}}>
                                        • <strong>TTL (Time to Live):</strong> This determines how long DNS resolvers
                                        cache
                                        the record. A shorter TTL means faster updates, but more frequent lookups, while
                                        a
                                        longer TTL means slower updates but less frequent lookups.
                                    </Typography>
                                </Box>

                                <Typography variant="body1">
                                    5. Save the record: After entering the details, save the new A record
                                </Typography>
                            </Box>

                            <Divider sx={{my: 3}}/>
                        </Box>
                        <Typography variant="h6" sx={{mb: 3, fontWeight: 500}}>
                            Connect Your Domain
                        </Typography>

                        <Box sx={{display: 'flex', flexDirection: {xs: 'column', sm: 'row'}, gap: {xs: 2, sm: 4}, mb: 2}}>
                            <TextField
                                placeholder="https://"
                                value={domain}
                                onChange={handleDomainChange}
                                variant="outlined"
                                sx={{
                                    flex: 1,               // Allow it to shrink or grow
                                    maxWidth: '700px'      // Decrease its width
                                }}
                            />
                            <Button
                                variant="contained"
                                onClick={handleValidate}
                                sx={{
                                    width: {xs: '100%', sm: 'auto'},
                                    minWidth: '140px',
                                    height: '56px',
                                    textTransform: 'none'
                                }}
                            >
                                {isLoading ? 'Validating...' : 'Validate domain'}
                            </Button>
                        </Box>


                        {validationStatus === 'success' && (
                            <Box sx={{display: 'flex', justifyContent: 'center', mb: 2}}>
                                <Alert
                                    icon={<CheckCircle/>}
                                    severity="success"
                                    sx={{
                                        width: {xs: '100%', sm: '400px'},
                                        maxWidth: '100%',
                                        backgroundColor: '#f0fff1ff',
                                        color: '#d32f2f',
                                        textAlign: 'center',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        '& .MuiAlert-icon': {
                                            color: '#4caf50',
                                            mr: 0,
                                            mb: 1,
                                        },
                                    }}
                                >
                                    <Typography variant="body2" sx={{fontWeight: 600}}>
                                        Custom Domain Connected!
                                    </Typography>
                                    <Typography variant="body2">
                                        Connected Domain: {connectedDomain}
                                    </Typography>
                                </Alert>
                            </Box>
                        )}

                        {validationStatus === 'error' && (
                            <Box sx={{display: 'flex', justifyContent: 'center', mb: 2}}>
                                <Alert
                                    severity="error"
                                    sx={{
                                        width: {xs: '100%', sm: '400px'},
                                        maxWidth: '100%',
                                        backgroundColor: '#fff0f0',
                                        color: '#d32f2f',
                                        textAlign: 'center',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Typography variant="body2" sx={{fontWeight: 600}}>
                                        Wrong Domain
                                    </Typography>
                                    <Typography variant="body2">
                                        Domain not connected.
                                    </Typography>
                                </Alert>
                            </Box>
                        )}
                    </CardContent>
                </Card>
        </Container>
    );
}

export default DomainConfiguration;