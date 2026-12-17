import PropTypes from "prop-types";
import {Link} from "react-router-dom";
import {
    Box,
    Button,
    Container,
    Grid,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import {Mail, MapPin, Phone} from "lucide-react";
import LoadingSpinner from "../../../LoadingSpinner/LoadingSpinner.jsx";
import EditableText from "../../component/EditableText.jsx";
import EditableTextField from "../../component/EditableTextField.jsx";
import EditableButton from "../../component/EditableButton.jsx";
import EditableImage from "../component/EditableImage.jsx";
import {getContactLabel, templateProps} from "../EditContactPageCom.type.js";

const contactIconMap = {
    email: Mail,
    phone: Phone,
    address: MapPin,
};

const PageHeader = ({title, subTitle, accent}) => (
    <Box
        component="section"
        sx={{
            borderBottom: "1px solid rgba(255,255,255,0.12)",
            background: `radial-gradient(circle at top, ${accent}22 0, transparent 40%), linear-gradient(135deg, #10100e 0%, #070706 100%)`,
        }}
    >
        <Container maxWidth="xl" sx={{py: {xs: 8, md: 10}, textAlign: "center"}}>
            <Typography
                component="h1"
                sx={{
                    fontFamily: "Georgia, serif",
                    fontSize: {xs: 38, md: 58},
                    lineHeight: 1.05,
                    color: accent,
                    mb: 2,
                }}
            >
                {title}
            </Typography>
            <Box sx={{fontSize: 12, letterSpacing: "0.3em", color: "rgba(255,255,255,0.55)", textTransform: "uppercase"}}>
                <Link to="../" style={{color: "inherit", textDecoration: "none"}}>Home</Link>
                <Box component="span" sx={{mx: 1.5, color: `${accent}99`}}>/</Box>
                <Box component="span" sx={{color: accent}}>Contact</Box>
            </Box>
            {subTitle && (
                <Typography sx={{mt: 2, mx: "auto", maxWidth: 640, color: "rgba(255,255,255,0.62)", fontSize: 14, lineHeight: 1.8}}>
                    {subTitle}
                </Typography>
            )}
        </Container>
    </Box>
);

const ContactInfoCard = ({type, value, accent}) => {
    const Icon = contactIconMap[type] || Mail;

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 2.5,
                border: `1px solid ${accent}55`,
                backgroundColor: "rgba(255,255,255,0.055)",
                p: 2.5,
                transition: "border-color 0.2s ease, transform 0.2s ease",
                "&:hover": {
                    borderColor: accent,
                    transform: "translateY(-2px)",
                },
            }}
        >
            <Box
                sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: `linear-gradient(135deg, ${accent}, ${accent}99)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#11100d",
                    flexShrink: 0,
                }}
            >
                <Icon size={20}/>
            </Box>
            <Box sx={{minWidth: 0, flex: 1}}>
                <Typography sx={{fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.50)"}}>
                    {getContactLabel(type)}
                </Typography>
                <Typography sx={{fontFamily: "Georgia, serif", fontSize: 19, color: "rgba(255,255,255,0.90)", mt: 0.5, overflowWrap: "anywhere"}}>
                    {value || "Not provided"}
                </Typography>
            </Box>
        </Box>
    );
};

const FormField = ({label, name, value, placeholder, type = "text", multiline, rows, onChange, accent}) => (
    <Box component="label" sx={{display: "block"}}>
        <Typography sx={{fontSize: 11, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(255,255,255,0.52)", mb: 1}}>
            {label}
        </Typography>
        <TextField
            name={name}
            value={value}
            onChange={onChange}
            type={type}
            placeholder={placeholder}
            fullWidth
            multiline={multiline}
            rows={rows}
            InputProps={{
                sx: {
                    borderRadius: 0,
                    color: "rgba(255,255,255,0.88)",
                    backgroundColor: "rgba(255,255,255,0.055)",
                    "& fieldset": {borderColor: "rgba(255,255,255,0.14)"},
                    "&:hover fieldset": {borderColor: `${accent}aa`},
                    "&.Mui-focused fieldset": {borderColor: accent},
                    "& textarea": {resize: "none"},
                },
            }}
            inputProps={{sx: {"&::placeholder": {color: "rgba(255,255,255,0.36)", opacity: 1}}}}
        />
    </Box>
);

const ContactForm = ({pageContent, formData, onInputChange, onSendMessage, accent}) => (
    <Box
        component="form"
        onSubmit={onSendMessage}
        sx={{
            border: `1px solid ${accent}55`,
            backgroundColor: "rgba(255,255,255,0.055)",
            p: {xs: 3, md: 4},
        }}
    >
        <Box sx={{mb: 3}}>
            <Typography sx={{fontFamily: "Georgia, serif", fontSize: 28, color: accent}}>
                {pageContent?.mainTitle}
            </Typography>
            <Typography sx={{fontSize: 14, color: "rgba(255,255,255,0.58)", mt: 0.75}}>
                {pageContent?.subTitle}
            </Typography>
        </Box>
        <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
                <FormField label={pageContent?.firstNameLabel} name="firstName" value={formData.firstName} placeholder={pageContent?.firstNamePlaceholder} onChange={onInputChange} accent={accent}/>
            </Grid>
            <Grid item xs={12} md={6}>
                <FormField label={pageContent?.lastNameLabel} name="lastName" value={formData.lastName} placeholder={pageContent?.lastNamePlaceholder} onChange={onInputChange} accent={accent}/>
            </Grid>
            <Grid item xs={12} md={6}>
                <FormField label={pageContent?.emailLabel} name="email" value={formData.email} type="email" placeholder={pageContent?.emailPlaceholder} onChange={onInputChange} accent={accent}/>
            </Grid>
            <Grid item xs={12} md={6}>
                <FormField label={pageContent?.contactLabel} name="contact" value={formData.contact} placeholder={pageContent?.contactPlaceholder} onChange={onInputChange} accent={accent}/>
            </Grid>
            <Grid item xs={12}>
                <FormField label={pageContent?.messageLabel} name="message" value={formData.message} placeholder={pageContent?.messagePlaceholder} onChange={onInputChange} accent={accent} multiline rows={5}/>
            </Grid>
            <Grid item xs={12}>
                <Button
                    type="submit"
                    fullWidth
                    sx={{
                        py: 1.45,
                        borderRadius: 0,
                        backgroundColor: accent,
                        color: "#11100d",
                        fontWeight: 900,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        boxShadow: "none",
                        "&:hover": {backgroundColor: accent, boxShadow: "none"},
                    }}
                >
                    {pageContent?.buttonText}
                </Button>
            </Grid>
        </Grid>
    </Box>
);

const ContactUsBlack = ({
    selectedColorPalette,
    isEditMode,
    isLoading,
    tempComponentContent,
    contacts,
    handelValueChange,
    handleRestoreDefault,
    handleAddContact,
    handleContactChange,
    handleRemoveContact,
    handleDragEnd,
    renderContactManager,
    formData,
    onInputChange,
    onSendMessage,
}) => {
    if (isLoading) return <LoadingSpinner/>;

    const accent = selectedColorPalette?.primary || "#c9a45c";
    const pageContent = tempComponentContent;

    if (isEditMode) {
        return (
            <Paper
                sx={{
                    px: {xs: 1.5, sm: 4}, py: {xs: 2, sm: 3}, overflow: "hidden",
                    border: `2px solid ${accent}`,
                    backgroundColor: '#1a1a1a',
                    color: 'rgba(255,255,255,0.88)',
                }}
            >
                <EditableText
                    field={"pageTitle"}
                    value={tempComponentContent?.pageTitle}
                    isEditMode={isEditMode}
                    tempTextContent={tempComponentContent}
                    handleTextChange={handelValueChange}
                    handleRestoreDefault={handleRestoreDefault}
                    variant={"h1"}
                    sx={{textAlign: "center", fontWeight: 700, color: accent}}
                />
                <EditableText
                    field={"pageSubTitle"}
                    value={tempComponentContent?.pageSubTitle}
                    isEditMode={isEditMode}
                    tempTextContent={tempComponentContent}
                    handleTextChange={handelValueChange}
                    handleRestoreDefault={handleRestoreDefault}
                    sx={{
                        textAlign: "center",
                        mt: 1,
                        color: "rgba(255,255,255,0.62)",
                        fontSize: "1.1rem",
                    }}
                />

                <Grid container spacing={4} mt={4}>
                    <Grid item xs={12} md={6}>
                        <Paper
                            elevation={3}
                            sx={{
                                p: {xs: 2, sm: 4},
                                borderRadius: "24px",
                                height: "100%",
                                backgroundColor: "#2a2a2a",
                                border: `1px solid ${accent}55`,
                            }}
                        >
                            <EditableText
                                field={"contactCardTitle"}
                                value={tempComponentContent?.contactCardTitle}
                                isEditMode={isEditMode}
                                tempTextContent={tempComponentContent}
                                handleTextChange={handelValueChange}
                                handleRestoreDefault={handleRestoreDefault}
                                sx={{
                                    fontWeight: 600,
                                    color: accent,
                                    mb: 1,
                                }}
                            />

                            <Stack spacing={3}>
                                {contacts.map((contact) => (
                                    <ContactInfoCard
                                        key={contact.id}
                                        type={contact.type}
                                        value={contact.value}
                                        accent={accent}
                                    />
                                ))}
                                <Box sx={{mt: 2}}>
                                    <EditableImage
                                        value={tempComponentContent.image}
                                        isEditMode={isEditMode}
                                        handleValueChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                    />
                                </Box>
                            </Stack>
                        </Paper>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Paper
                            elevation={3}
                            sx={{
                                p: {xs: 2, sm: 4},
                                borderRadius: "24px",
                                backgroundColor: "#2a2a2a",
                                border: `1px solid ${accent}55`,
                            }}
                        >
                            <EditableText
                                field={"mainTitle"}
                                value={tempComponentContent.mainTitle}
                                isEditMode={isEditMode}
                                tempTextContent={tempComponentContent}
                                handleTextChange={handelValueChange}
                                handleRestoreDefault={handleRestoreDefault}
                                sx={{
                                    fontSize: '1.5rem',
                                    fontWeight: 700,
                                    mb: 1,
                                    color: accent,
                                }}
                            />
                            <EditableText
                                field={"subTitle"}
                                value={tempComponentContent.subTitle}
                                isEditMode={isEditMode}
                                tempTextContent={tempComponentContent}
                                handleTextChange={handelValueChange}
                                handleRestoreDefault={handleRestoreDefault}
                                sx={{
                                    fontSize: '1rem',
                                    mb: 3,
                                    color: "rgba(255,255,255,0.58)",
                                    fontWeight: 400,
                                }}
                            />
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <EditableText
                                        field={"firstNameLabel"}
                                        value={tempComponentContent.firstNameLabel}
                                        isEditMode={isEditMode}
                                        tempTextContent={tempComponentContent}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        sx={{
                                            mb: 0.5,
                                            fontWeight: 600,
                                            color: "rgba(255,255,255,0.8)",
                                        }}
                                    />
                                    <EditableTextField
                                        field={"firstNamePlaceholder"}
                                        value={tempComponentContent.firstNamePlaceholder}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        InputProps={{
                                            sx: {bgcolor: "#333", borderRadius: 3, color: "#fff"},
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <EditableText
                                        field={"lastNameLabel"}
                                        value={tempComponentContent.lastNameLabel}
                                        isEditMode={isEditMode}
                                        tempTextContent={tempComponentContent}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        sx={{
                                            mb: 0.5,
                                            fontWeight: 600,
                                            color: "rgba(255,255,255,0.8)",
                                        }}
                                    />
                                    <EditableTextField
                                        field={"lastNamePlaceholder"}
                                        value={tempComponentContent.lastNamePlaceholder}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        InputProps={{
                                            sx: {bgcolor: "#333", borderRadius: 3, color: "#fff"},
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <EditableText
                                        field={"emailLabel"}
                                        value={tempComponentContent.emailLabel}
                                        isEditMode={isEditMode}
                                        tempTextContent={tempComponentContent}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        sx={{
                                            mb: 0.5,
                                            fontWeight: 600,
                                            color: "rgba(255,255,255,0.8)",
                                        }}
                                    />
                                    <EditableTextField
                                        field={"emailPlaceholder"}
                                        value={tempComponentContent.emailPlaceholder}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        InputProps={{
                                            sx: {bgcolor: "#333", borderRadius: 3, color: "#fff"},
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <EditableText
                                        field={"contactLabel"}
                                        value={tempComponentContent.contactLabel}
                                        isEditMode={isEditMode}
                                        tempTextContent={tempComponentContent}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        sx={{
                                            mb: 0.5,
                                            fontWeight: 600,
                                            color: "rgba(255,255,255,0.8)",
                                        }}
                                    />
                                    <EditableTextField
                                        field={"contactPlaceholder"}
                                        value={tempComponentContent.contactPlaceholder}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">+94</InputAdornment>
                                            ),
                                            sx: {bgcolor: "#333", borderRadius: 3, color: "#fff"},
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <EditableText
                                        field={"messageLabel"}
                                        value={tempComponentContent.messageLabel}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        tempTextContent={tempComponentContent}
                                        sx={{
                                            fontWeight: 600,
                                            mb: 0.5,
                                            color: "rgba(255,255,255,0.8)",
                                        }}
                                    />
                                    <EditableTextField
                                        field={"messagePlaceholder"}
                                        value={tempComponentContent?.messagePlaceholder}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        fullWidth
                                        multiline
                                        rows={4}
                                        InputProps={{
                                            sx: {bgcolor: "#333", borderRadius: 3, color: "#fff"},
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sx={{textAlign: "center", mt: 2}}>
                                    <EditableButton
                                        value={tempComponentContent.buttonText}
                                        handelValueChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        variant={"contained"}
                                        isEdit={isEditMode}
                                        selectedColorPalette={selectedColorPalette}
                                        sx={{
                                            px: 4,
                                            py: 1.5,
                                            borderRadius: 3,
                                            fontWeight: 700,
                                            textTransform: "none",
                                            backgroundColor: accent,
                                            width: {xs: "100%", sm: "50%"},
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </Paper>
                    </Grid>
                </Grid>

                {isEditMode && renderContactManager({
                    contacts,
                    handleAddContact,
                    handleContactChange,
                    handleRemoveContact,
                    handleDragEnd,
                    selectedColorPalette,
                })}
            </Paper>
        );
    }

    return (
        <Box sx={{minHeight: "100vh", backgroundColor: "#070706", color: "rgba(255,255,255,0.88)"}}>
            <PageHeader title={pageContent?.pageTitle || "Get in Touch"} subTitle={pageContent?.pageSubTitle} accent={accent}/>
            <Container maxWidth="xl" sx={{py: {xs: 8, md: 10}}}>
                <Grid container spacing={{xs: 5, lg: 6}}>
                    <Grid item xs={12} lg={5}>
                        <Stack spacing={3}>
                            <Box>
                                <Typography sx={{fontFamily: "Georgia, serif", fontSize: {xs: 32, md: 40}, mb: 1.5, color: "#fff"}}>
                                    {pageContent?.contactCardTitle}
                                </Typography>
                                <Typography sx={{fontSize: 14, color: "rgba(255,255,255,0.58)", maxWidth: 460, lineHeight: 1.8}}>
                                    {pageContent?.pageSubTitle}
                                </Typography>
                            </Box>
                            <Stack spacing={2}>
                                {(contacts || []).map((contact) => (
                                    <ContactInfoCard key={contact.id || `${contact.type}-${contact.value}`} type={contact.type} value={contact.value} accent={accent}/>
                                ))}
                            </Stack>
                            {pageContent?.image && (
                                <Box
                                    component="img"
                                    src={encodeURI(`${import.meta.env.VITE_BASE_URL}/media/${pageContent.image}?type=banner`)}
                                    sx={{width: "100%", height: 220, objectFit: "cover", border: `1px solid ${accent}55`}}
                                />
                            )}
                        </Stack>
                    </Grid>
                    <Grid item xs={12} lg={7}>
                        <ContactForm pageContent={pageContent} formData={formData} onInputChange={onInputChange} onSendMessage={onSendMessage} accent={accent}/>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

PageHeader.propTypes = {
    title: PropTypes.string,
    subTitle: PropTypes.string,
    accent: PropTypes.string.isRequired,
};
ContactInfoCard.propTypes = {
    type: PropTypes.string,
    value: PropTypes.string,
    accent: PropTypes.string.isRequired,
};
FormField.propTypes = {
    label: PropTypes.string,
    name: PropTypes.string.isRequired,
    value: PropTypes.string,
    placeholder: PropTypes.string,
    type: PropTypes.string,
    multiline: PropTypes.bool,
    rows: PropTypes.number,
    onChange: PropTypes.func,
    accent: PropTypes.string.isRequired,
};
ContactForm.propTypes = {
    pageContent: PropTypes.object,
    formData: PropTypes.object,
    onInputChange: PropTypes.func,
    onSendMessage: PropTypes.func,
    accent: PropTypes.string.isRequired,
};
ContactUsBlack.propTypes = templateProps;

export default ContactUsBlack;
