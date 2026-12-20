import {
    Box,
    Grid,
    InputAdornment,
    Paper,
    Stack,
} from "@mui/material";
import EditableText from "../../component/EditableText.jsx";
import EditableTextField from "../../component/EditableTextField.jsx";
import EditableButton from "../../component/EditableButton.jsx";
import ContactSection from "../component/ContactSection.jsx";
import EditableImage from "../component/EditableImage.jsx";
import {templateProps} from "../EditContactPageCom.type.js";

const EditContactPageComDefault = ({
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
}) => {
    return (
        isLoading ? null :
            <Paper
                sx={{
                    px: { xs: 2, md: 4 }, py: 3, overflow: "hidden", overflowWrap: "anywhere",
                    border: `2px solid ${selectedColorPalette?.primary}`,
                    backgroundColor: '#f5f6f7',
                }}>
                <EditableText
                    field={"pageTitle"}
                    value={tempComponentContent?.pageTitle}
                    isEditMode={isEditMode}
                    tempTextContent={tempComponentContent}
                    handleTextChange={handelValueChange}
                    handleRestoreDefault={handleRestoreDefault}
                    variant={"h1"}
                    sx={{textAlign: "center", fontWeight: 700, color: selectedColorPalette?.primary}}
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
                        color: "#666",
                        fontSize: "1.1rem",
                    }}
                />

                <Grid container spacing={{ xs: 2, md: 4 }} mt={{ xs: 1, md: 4 }}>
                    <Grid item xs={12} md={6}>
                        <Paper
                            elevation={3}
                            sx={{
                                p: { xs: 2, md: 4 },
                                borderRadius: "24px",
                                height: "100%",
                                backgroundImage: `linear-gradient(to top right, ${selectedColorPalette?.secondary}, #FFFFFF 50%, #FFFFFF)`,
                            }}>
                            <EditableText
                                field={"contactCardTitle"}
                                value={tempComponentContent?.contactCardTitle}
                                isEditMode={isEditMode}
                                tempTextContent={tempComponentContent}
                                handleTextChange={handelValueChange}
                                handleRestoreDefault={handleRestoreDefault}
                                sx={{
                                    fontWeight: 600,
                                    color: "#5a4747",
                                    mb: 1
                                }}

                            />

                            <Stack spacing={3}>
                                {contacts.map((contact) => (
                                    <ContactSection
                                        key={contact.id}
                                        type={contact.type}
                                        value={contact.value}
                                        selectedColorPalette={selectedColorPalette}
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
                                p: { xs: 2, md: 4 },
                                borderRadius: "24px"
                            }}>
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
                                    color: "#333",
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
                                            fontWeight: 600
                                        }}
                                    />
                                    <EditableTextField
                                        field={"firstNamePlaceholder"}
                                        value={tempComponentContent.firstNamePlaceholder}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        InputProps={{
                                            sx: {bgcolor: "#fff", borderRadius: 3},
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
                                            fontWeight: 600
                                        }}
                                    />
                                    <EditableTextField
                                        field={"lastNamePlaceholder"}
                                        value={tempComponentContent.lastNamePlaceholder}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        InputProps={{
                                            sx: {bgcolor: "#fff", borderRadius: 3},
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
                                            fontWeight: 600
                                        }}
                                    />
                                    <EditableTextField
                                        field={"emailPlaceholder"}
                                        value={tempComponentContent.emailPlaceholder}
                                        isEditMode={isEditMode}
                                        handleTextChange={handelValueChange}
                                        handleRestoreDefault={handleRestoreDefault}
                                        InputProps={{
                                            sx: {bgcolor: "#fff", borderRadius: 3},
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
                                            fontWeight: 600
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
                                            sx: {bgcolor: "#fff", borderRadius: 3},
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
                                            mb: 0.5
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
                                            sx: {bgcolor: "#fff", borderRadius: 3},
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
                                            backgroundColor: "#ca3a31",
                                            width: { xs: "100%", sm: "50%" },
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
    )
};

EditContactPageComDefault.propTypes = templateProps;

export default EditContactPageComDefault;
