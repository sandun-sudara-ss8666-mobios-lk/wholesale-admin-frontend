import PropTypes from "prop-types";
import { Box, Grid, Switch, TextField, Typography } from "@mui/material";
import { DragIndicator } from "@mui/icons-material";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";

const DEFAULT_ELEMENTS_ORDER = [
    {id: "logo", type: "logo", label: "Logo & Text", visible: true},
    {id: "search", type: "search", label: "Search Bar", visible: true},
    {id: "cart", type: "cart", label: "Cart", visible: true},
    {id: "login", type: "login", label: "Login Button", visible: true},
];

const getElementsOrder = (tempData) => (
    Array.isArray(tempData?.elementsOrder) && tempData.elementsOrder.length > 0
        ? tempData.elementsOrder
        : DEFAULT_ELEMENTS_ORDER
);

function EditableTopBar({ tempData, setTempData }) {
    const elementsOrder = getElementsOrder(tempData);

    const updateElementsOrder = (nextElementsOrder) => {
        setTempData?.((prev) => ({
            ...prev,
            elementsOrder: nextElementsOrder,
        }));
    };

    const handleDragEnd = (result) => {
        if (!result.destination) return;

        const nextElementsOrder = Array.from(elementsOrder);
        const [reorderedItem] = nextElementsOrder.splice(result.source.index, 1);
        nextElementsOrder.splice(result.destination.index, 0, reorderedItem);

        updateElementsOrder(nextElementsOrder);
    };

    const handleVisibilityChange = (elementId, checked) => {
        updateElementsOrder(
            elementsOrder.map((element) => (
                element.id === elementId ? {...element, visible: checked} : element
            ))
        );
    };

    return (
        <Box>
            <Grid container spacing={3}>
                <Grid item xs={12} md={7}>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                        Arrange Elements (Drag to reorder)
                    </Typography>

                    <DragDropContext onDragEnd={handleDragEnd}>
                        <Droppable droppableId="topbar-elements">
                            {(provided) => (
                                <Box
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    sx={{
                                        minHeight: 200,
                                        border: "2px dashed #ccc",
                                        p: 2,
                                        borderRadius: 1,
                                    }}
                                >
                                    {elementsOrder.map((element, index) => (
                                        <Draggable
                                            key={element.id}
                                            draggableId={element.id}
                                            index={index}
                                            isDragDisabled={!element.visible}
                                        >
                                            {(provided) => (
                                                <Box
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    sx={{
                                                        mb: 1,
                                                        p: 1,
                                                        border: "1px solid #ddd",
                                                        borderRadius: 1,
                                                        backgroundColor: element.visible ? "#f9f9f9" : "#e0e0e0",
                                                        opacity: element.visible ? 1 : 0.5,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        "&:hover": {
                                                            backgroundColor: element.visible ? "#f0f0f0" : "#d0d0d0",
                                                        },
                                                    }}
                                                >
                                                    <Box {...provided.dragHandleProps} sx={{mr: 1, color: "#666"}}>
                                                        <DragIndicator/>
                                                    </Box>
                                                    <Typography sx={{flex: 1}}>
                                                        {element.label}
                                                    </Typography>
                                                    <Switch
                                                        size="small"
                                                        checked={!!element.visible}
                                                        onChange={(event) => handleVisibilityChange(element.id, event.target.checked)}
                                                    />
                                                </Box>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </Box>
                            )}
                        </Droppable>
                    </DragDropContext>
                </Grid>

                <Grid item xs={12} md={5}>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                        Top Bar Wording & Details
                    </Typography>

                    <TextField
                        fullWidth
                        size="small"
                        label="Customer Care Phone / Text"
                        value={tempData?.supportPhone ?? ""}
                        placeholder="+1 (800) 555-0199"
                        onChange={(e) =>
                            setTempData?.((prev) => ({
                                ...prev,
                                supportPhone: e.target.value,
                            }))
                        }
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        fullWidth
                        size="small"
                        label="Shipping & Delivery Notice"
                        value={tempData?.shippingNotice ?? ""}
                        placeholder="Free Express Delivery on orders over $50"
                        onChange={(e) =>
                            setTempData?.((prev) => ({
                                ...prev,
                                shippingNotice: e.target.value,
                            }))
                        }
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        fullWidth
                        size="small"
                        label="Track Order Link Text"
                        value={tempData?.trackOrderText ?? ""}
                        placeholder="Track Order"
                        onChange={(e) =>
                            setTempData?.((prev) => ({
                                ...prev,
                                trackOrderText: e.target.value,
                            }))
                        }
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        fullWidth
                        size="small"
                        label="Help & Support Link Text"
                        value={tempData?.helpSupportText ?? ""}
                        placeholder="Help & Support"
                        onChange={(e) =>
                            setTempData?.((prev) => ({
                                ...prev,
                                helpSupportText: e.target.value,
                            }))
                        }
                    />
                </Grid>
            </Grid>
        </Box>
    );
}

EditableTopBar.propTypes = {
    isEditMode: PropTypes.bool,
    tempData: PropTypes.object,
    setTempData: PropTypes.func,
};

export default EditableTopBar;
