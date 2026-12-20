import {forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useState} from "react";
import {useSelector} from "react-redux";
import {useParams} from "react-router-dom";
import {Box, Button, IconButton, MenuItem, Select, TextField, Typography} from "@mui/material";
import {DragDropContext, Draggable, Droppable} from "@hello-pangea/dnd";
import {Delete, DragIndicator} from "@mui/icons-material";
import TemplateService from "../../../service/TemplateService.js";
import ImageService from "../../../service/ImageService.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import PageSkeleton from "../component/PageSkeleton.jsx";
import {indexProps} from "./EditContactPageCom.type.js";

const defaultContent = {
    pageTitle: "Get in Touch",
    pageSubTitle: "Have a question or want to work together? We're here to help!",
    mainTitle: "Send Us a Message",
    subTitle: "Feel free to contact us",
    firstNameLabel: "First Name",
    lastNameLabel: "Last Name",
    emailLabel: "E-mail",
    contactLabel: "Contact Details",
    messageLabel: "Message",
    buttonText: "Send a Message",
    firstNamePlaceholder: "Enter Your First Name",
    lastNamePlaceholder: "Enter Your Last Name",
    emailPlaceholder: "Enter Your E-mail",
    contactPlaceholder: "Enter Your Contact Number",
    messagePlaceholder: "Enter Your Message",
    contactCardTitle: "Hi ! we are always here to help you",
    image: null,
}

const defaultContacts = [
    {id: "1", type: "phone", value: "071 234567"},
    {id: "2", type: "email", value: "abc@gmail.com"},
    {id: "3", type: "address", value: "Colombo 04"},
]

const renderContactManager = ({
    contacts = [],
    handleAddContact = () => {},
    handleContactChange = () => {},
    handleRemoveContact = () => {},
    handleDragEnd = () => {},
    selectedColorPalette = {},
} = {}) => (
    <Box sx={{mt: 4}}>
        <Box sx={{
            display: "flex",
            flexDirection: {xs: "column", sm: "row"},
            justifyContent: "space-between",
            alignItems: {xs: "flex-start", sm: "center"},
            gap: 1.5,
            mb: 2
        }}>
            <Typography variant="h6" fontWeight={600}>
                Contact Section Settings
            </Typography>
            <Button
                variant="contained"
                onClick={handleAddContact}
                disabled={contacts.length >= 3}
                sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    backgroundColor: selectedColorPalette?.primary,
                }}
            >
                + Add Contact
            </Button>
        </Box>

        <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="contacts">
                {(provided) => (
                    <Box
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        sx={{
                            minHeight: 150,
                            border: "2px dashed #ccc",
                            p: 2,
                            borderRadius: 2,
                            mb: 2,
                        }}
                    >
                        {contacts.map((contact, index) => (
                            <Draggable key={contact.id} draggableId={contact.id} index={index}>
                                {(provided, snapshot) => (
                                    <Box
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        sx={{
                                            mb: 2,
                                            p: 2,
                                            border: "1px solid #ddd",
                                            borderRadius: 2,
                                            backgroundColor: snapshot.isDragging ? "#f0f0f0" : "#fafafa",
                                            display: "flex",
                                            alignItems: "center",
                                            flexWrap: {xs: "wrap", sm: "nowrap"},
                                            gap: 1,
                                        }}
                                    >
                                        <Box {...provided.dragHandleProps} sx={{color: "#666"}}>
                                            <DragIndicator/>
                                        </Box>

                                        <Select
                                            size="small"
                                            variant="outlined"
                                            value={contact.type}
                                            onChange={(e) =>
                                                handleContactChange(contact.id, "type", e.target.value)
                                            }
                                            sx={{flex: {xs: "1 1 140px", sm: "0 0 150px"}, width: {sm: 150}}}
                                        >
                                            <MenuItem value="phone">Phone Number</MenuItem>
                                            <MenuItem value="email">Email</MenuItem>
                                            <MenuItem value="address">Address</MenuItem>
                                        </Select>

                                        <TextField
                                            size="small"
                                            variant="outlined"
                                            placeholder="Enter value"
                                            value={contact.value}
                                            onChange={(e) =>
                                                handleContactChange(contact.id, "value", e.target.value)
                                            }
                                            sx={{flex: {xs: "1 1 100%", sm: 1}, minWidth: 0, order: {xs: 4, sm: 0}}}
                                        />

                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => handleRemoveContact(contact.id)}
                                            sx={{order: {xs: 3, sm: 0}}}
                                        >
                                            <Delete/>
                                        </IconButton>
                                    </Box>
                                )}
                            </Draggable>
                        ))}
                        {provided.placeholder}
                    </Box>
                )}
            </Droppable>
        </DragDropContext>
    </Box>
);

const components = {
    default: lazy(() => import("./template/EditContactPageCom.default.jsx")),
    black: lazy(() => import("./template/EditContactPageCom.black.jsx")),
    modern: lazy(() => import("./template/EditContactPageCom.modern.jsx")),
    classic: lazy(() => import("./template/EditContactPageCom.classic.jsx")),
    minimalist: lazy(() => import("./template/EditContactPageCom.minimalist.jsx")),
};

const EditContactPageCom = forwardRef(({selectedColorPalette, isEditMode}, ref) => {
    const vendorId = useSelector((state) => state.auth.userData.id);
    const [componentContent, setComponentContent] = useState(defaultContent)
    const [tempComponentContent, setTempComponentContent] = useState(defaultContent)
    const [isLoading, setIsLoading] = useState(false);
    const [isChanged, setIsChanged] = useState(false);

    const [contacts, setContacts] = useState(defaultContacts);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        contact: "",
        message: "",
    });

    const handleSaveChanges = () => {
        setComponentContent(tempComponentContent)
    }
    const handleCancelChanges = () => {
        setTempComponentContent(componentContent)
        setIsChanged(false);
    }

    const handelValueChange = (filed, value) => {
        setTempComponentContent((prev) => ({
                ...prev,
                [filed]: value,
            }
        ))
        setIsChanged(true)
    }

    const handleRestoreDefault = (filed) => {
        setTempComponentContent((prev) => ({
            ...prev,
            [filed]: defaultContent[filed]
        }))
        setIsChanged(true)
    }

    const fetchPageContent = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await TemplateService.templateView({
                vendor_id: vendorId,
                path: "contact",
            });
            if (response.status === 201 && response.data && response.data.data) {
                const components = response.data.data.components || [];
                const main = components.find((c) => c.type === "Main");
                const contacts = components.find((c) => c.type === "Contacts")?.props?.contacts || [];
                const fetchedContent = main?.props;

                setComponentContent(fetchedContent);
                setTempComponentContent(fetchedContent);
                setContacts(contacts);
            } else {
                setComponentContent(defaultContent);
                setTempComponentContent(defaultContent);
                setContacts(defaultContacts);
            }
        } catch (e) {
            console.log(e);
        } finally {
            setIsLoading(false);
        }
    }, [vendorId])

    useImperativeHandle(ref, () => ({
        getContent: async () => {
            if (!isChanged) {
                console.log("No changes to save. in Contact page");
                return {
                    isSuccess: true,
                    message: "No changes to save. in Contact page",
                    name: "Product page",
                }
            }

            const contentToSave = {...componentContent};
            let imageObj = tempComponentContent?.image;

            if (imageObj?.file instanceof File) {
                imageObj.preview = await ImageService.uploadImage({
                    file: imageObj.file,
                    type: "banner"
                })
                contentToSave.image = imageObj.preview;
            }
            const pageContent = [
                {
                    type: "Main",
                    props: contentToSave,
                    settings: {}
                },
                {
                    type: "Contacts",
                    props: {
                        contacts: contacts,
                    }
                }
            ]

            const response = await TemplateService.templateSave({
                name: "Contact_Page",
                path: "contact",
                vendor_id: vendorId,
                preview_image: null,
                components: pageContent,
            });

            if (response.status === 201) {
                return {
                    isSuccess: true,
                    message: "Product page content saved successfully",
                    name: "Product page",
                }
            } else {
                return {
                    isSuccess: false,
                    message: "Product page content save unsuccessful",
                    name: "Product page",
                }
            }
        },
        handleSaveChanges,
        handleCancelChanges
    }))

    useEffect(() => {
        fetchPageContent();
    }, [])

    const handleAddContact = () => {
        if (contacts.length >= 3) return;
        const newContact = {
            id: Date.now().toString(),
            type: "phone",
            value: "",
        };
        setContacts((prev) => [...prev, newContact]);
        setIsChanged(true);
    };

    const handleContactChange = (id, field, value) => {
        setContacts((prev) =>
            prev.map((c) => (c.id === id ? {...c, [field]: value} : c))
        );
        setIsChanged(true);
    };

    const handleRemoveContact = (id) => {
        setContacts((prev) => prev.filter((c) => c.id !== id));
        setIsChanged(true);
    };

    const handleDragEnd = (result) => {
        if (!result.destination) return;
        const updatedContacts = Array.from(contacts);
        const [movedItem] = updatedContacts.splice(result.source.index, 1);
        updatedContacts.splice(result.destination.index, 0, movedItem);
        setContacts(updatedContacts);
        setIsChanged(true);
    };

    const onInputChange = (e) => {
        const {name, value} = e.target;
        setFormData((prev) => ({...prev, [name]: value}));
    };

    const onSendMessage = (e) => {
        e.preventDefault();
        console.log("Contact form submitted:", formData);
    };

    const {templateId} = useParams();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;

    return (
        <>
            {isLoading ? (
                <PageSkeleton/>
            ) : (
                <Suspense fallback={<PageSkeleton/>}>
                    <SelectedComponent
                        selectedColorPalette={selectedColorPalette}
                        isEditMode={isEditMode}
                        isLoading={isLoading}
                        componentContent={componentContent}
                        tempComponentContent={tempComponentContent}
                        contacts={contacts}
                        handelValueChange={handelValueChange}
                        handleRestoreDefault={handleRestoreDefault}
                        handleAddContact={handleAddContact}
                        handleContactChange={handleContactChange}
                        handleRemoveContact={handleRemoveContact}
                        handleDragEnd={handleDragEnd}
                        renderContactManager={renderContactManager}
                        formData={formData}
                        onInputChange={onInputChange}
                        onSendMessage={onSendMessage}
                    />
                </Suspense>
            )}
        </>
    )
})

EditContactPageCom.displayName = "EditContactPageCom";

EditContactPageCom.propTypes = indexProps;

export default EditContactPageCom;
