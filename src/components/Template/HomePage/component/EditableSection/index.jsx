import {forwardRef, lazy, Suspense, useCallback, useImperativeHandle, useMemo, useState} from "react";
import {Box, Button, FormControl, IconButton, InputLabel, MenuItem, Paper, Select, TextField, Typography} from "@mui/material";
import {DragDropContext, Draggable, Droppable} from "@hello-pangea/dnd";
import {DragIndicator} from "@mui/icons-material";
import DeleteIcon from "@mui/icons-material/Delete";
import {useParams} from "react-router-dom";
import {DEFAULT_SECTION_TYPE_OPTIONS} from "../../homePageDefaults.js";
import {indexProps} from "./EditableSection.type.js";
import getTemplateName from "../../../../../utils/getTemplateName.js";

const components = {
  default: lazy(() => import("./template/EditableSection.default.jsx")),
  black: lazy(() => import("./template/EditableSection.black.jsx")),
  modern: lazy(() => import("./template/EditableSection.modern.jsx")),
  classic: lazy(() => import("./template/EditableSection.classic.jsx")),
  minimalist: lazy(() => import("./template/EditableSection.minimalist.jsx")),
};

const createSection = (title, type, alignment = "left") => ({
  sectionKey: `${type}-${Date.now()}`,
  title,
  type,
  alignment,
  style: "modern",
  props:
    type === "VIDEO"
      ? { videos: [] }
      : { images: [null, null, null] },
});

const EditableSection = forwardRef(
  ({sections, isEditMode, setSections, setIsChanged}, ref) => {
    const [newSectionTitle, setNewSectionTitle] = useState("");
    const [newSectionType, setNewSectionType] = useState(
      DEFAULT_SECTION_TYPE_OPTIONS[0].type
    );

    const safeSections = useMemo(
      () => (Array.isArray(sections) ? sections : []),
      [sections]
    );

    const markAsChanged = useCallback(() => {
      setIsChanged(true);
    }, [setIsChanged]);

    const handleSectionTitleChange = useCallback(
      (index, newTitle) => {
        setSections((prev) =>
          (Array.isArray(prev) ? prev : []).map((section, i) =>
            i === index ? {...section, title: newTitle} : section
          )
        );
        markAsChanged();
      },
      [setSections, markAsChanged]
    );

    const handleSectionAlignmentChange = useCallback(
      (index, newAlignment) => {
        setSections((prev) =>
          (Array.isArray(prev) ? prev : []).map((section, i) =>
            i === index ? {...section, alignment: newAlignment} : section
          )
        );
        markAsChanged();
      },
      [setSections, markAsChanged]
    );

    const handleSectionDragEnd = useCallback(
      (result) => {
        if (!result.destination) return;

        const items = Array.from(safeSections);
        const [removed] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, removed);

        setSections(items);
        markAsChanged();
      },
      [safeSections, setSections, markAsChanged]
    );

    const handleDeleteSection = useCallback(
      (index) => {
        setSections((prev) =>
          (Array.isArray(prev) ? prev : []).filter((_, i) => i !== index)
        );
        markAsChanged();
      },
      [setSections, markAsChanged]
    );

    const handleAddSection = useCallback(() => {
      const title = newSectionTitle.trim();
      if (!title) return;

      setSections((prev) => [
        ...(Array.isArray(prev) ? prev : []),
        createSection(title, newSectionType),
      ]);

      setNewSectionTitle("");
      setNewSectionType(DEFAULT_SECTION_TYPE_OPTIONS[0].type);
      markAsChanged();
    }, [newSectionTitle, newSectionType, setSections, markAsChanged]);

    useImperativeHandle(ref, () => ({
      handleSave: async () => {
        return safeSections;
      },
      handleCancel: () => {},
      getContent: async () => safeSections,
    }));

    const {templateId} = useParams();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;

    if (!isEditMode) {
      return (
        <Suspense fallback={<Box sx={{minHeight: 200}} />}>
          <SelectedComponent
            sections={safeSections}
            isEditMode={isEditMode}
            setSections={setSections}
            setIsChanged={setIsChanged}
          />
        </Suspense>
      );
    }

    return (
      <Suspense fallback={<Box sx={{minHeight: 200}} />}>
        <Paper elevation={3} sx={{p: {xs: 1.5, sm: 3}, mb: 2}}>
          <Box sx={{mb: 4}}>
            <Typography variant="h6" sx={{mb: 2}}>
              Edit Sections
            </Typography>

            <Box sx={{mb: 4}}>
              <Typography variant="subtitle1" gutterBottom>
                Live Preview
              </Typography>
              <Box sx={{
                border: "2px dashed #ccc",
                borderRadius: 2,
                overflow: "hidden",
                backgroundColor: "#fafafa",
                position: "relative"
              }}>
                <SelectedComponent
                  sections={safeSections}
                  isEditMode={isEditMode}
                  setSections={setSections}
                  setIsChanged={setIsChanged}
                />
              </Box>
            </Box>

            <DragDropContext onDragEnd={handleSectionDragEnd}>
              <Droppable droppableId="sections-droppable">
                {(provided) => (
                  <Box ref={provided.innerRef} {...provided.droppableProps}>
                    {safeSections.map((section, index) => (
                      <Draggable
                        key={section.sectionKey}
                        draggableId={section.sectionKey}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <Box
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            sx={{
                              display: "flex",
                              flexWrap: {xs: "wrap", sm: "nowrap"},
                              alignItems: "center",
                              gap: {xs: 1, sm: 0},
                              mb: 1,
                              p: 1,
                              bgcolor: snapshot.isDragging ? "#e0f7fa" : "#fff",
                              borderRadius: 1,
                              boxShadow: snapshot.isDragging ? 2 : 0,
                            }}
                          >
                            <Box {...provided.dragHandleProps}>
                              <DragIndicator sx={{cursor: "grab"}} />
                            </Box>

                            <TextField
                              value={section.title}
                              onChange={(event) =>
                                handleSectionTitleChange(index, event.target.value)
                              }
                              size="small"
                              label="Section Title"
                              sx={{flex: 1, minWidth: {xs: "calc(100% - 44px)", sm: 0}, mx: {xs: 0, sm: 1.5}}}
                            />

                            <FormControl size="small" sx={{minWidth: 110, flex: {xs: 1, sm: "0 0 auto"}, mr: {xs: 0, sm: 1}}}>
                              <InputLabel>Align</InputLabel>
                              <Select
                                value={section.alignment || "left"}
                                label="Align"
                                onChange={(event) =>
                                  handleSectionAlignmentChange(index, event.target.value)
                                }
                              >
                                <MenuItem value="left">Left</MenuItem>
                                <MenuItem value="center">Center</MenuItem>
                              </Select>
                            </FormControl>

                            <IconButton
                              onClick={() => handleDeleteSection(index)}
                              color="error"
                            >
                              <DeleteIcon />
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

            <Box sx={{display: "flex", flexDirection: {xs: "column", sm: "row"}, alignItems: {xs: "stretch", sm: "center"}, mt: 3, gap: 2}}>
              <TextField
                label="Section Title"
                value={newSectionTitle}
                onChange={(event) => setNewSectionTitle(event.target.value)}
                size="small"
                sx={{flex: {xs: "none", sm: 2}}}
              />

              <FormControl size="small" sx={{flex: {xs: "none", sm: 1}}}>
                <InputLabel>Type</InputLabel>
                <Select
                  value={newSectionType}
                  label="Type"
                  onChange={(event) => setNewSectionType(event.target.value)}
                >
                  {DEFAULT_SECTION_TYPE_OPTIONS.map((option) => (
                    <MenuItem key={option.type} value={option.type}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                variant="contained"
                onClick={handleAddSection}
                disabled={!newSectionTitle.trim()}
              >
                Add Section
              </Button>
            </Box>
          </Box>
        </Paper>
      </Suspense>
    );
  }
);

EditableSection.displayName = "EditableSection";
EditableSection.propTypes = indexProps;

export default EditableSection;
