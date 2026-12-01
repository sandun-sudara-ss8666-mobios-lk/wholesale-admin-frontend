import {Box, Container, Typography} from "@mui/material";
import {templateProps} from "../EditableSection.type.js";
import ProductSection from "../../ProductSection.jsx";
import PromotionsSection from "../../PromotionsSection.jsx";
import VideoSection from "../../VideoSection.jsx";
import {selectSelectedPalette} from "../../../../../../reducers/palletteReducer.js";
import {useSelector} from "react-redux";

const SectionPreview = ({section, index, isEditMode, setSections, setIsChanged}) => {
    if (section.type === "PROMOTION") {
        return (
            <PromotionsSection
                key={section.sectionKey}
                title={section.title}
                isEditMode={isEditMode}
                section={section}
                setSections={setSections}
                images={section.props?.images ?? []}
                index={index}
                setIsChanged={setIsChanged}
            />
        );
    }

    if (section.type === "VIDEO") {
        return (
            <VideoSection
                key={section.sectionKey}
                title={section.title}
                isEditMode={isEditMode}
                section={section}
                setSections={setSections}
                videos={section.props?.videos ?? []}
                index={index}
                setIsChanged={setIsChanged}
            />
        );
    }

    return <ProductSection key={section.sectionKey} title={section.title}/>;
};

const EditableSectionBlack = ({sections, isEditMode, setSections, setIsChanged}) => {
    const safeSections = Array.isArray(sections) ? sections : [];
    const selectedColorPalette = useSelector(selectSelectedPalette);

    return (
        <Box sx={{backgroundColor: "#1a1a1a", color: "#fff"}}>
            {safeSections.map((section, index) => {
                if (!isEditMode && section.type === "VIDEO") {
                    const validVideos = (section.props?.videos || []).filter(
                        (v) => Boolean(v?.url && typeof v.url === "string" && v.url.trim())
                    );
                    if (validVideos.length === 0) return null;
                }

                return (
                    <Container maxWidth="lg" sx={{mb: 4}} key={index}>
                        <Typography
                            variant="h5"
                            fontWeight="bold"
                            color={selectedColorPalette?.primary || "primary.main"}
                            sx={{mb: 3, textAlign: "center"}}
                        >
                            {section.title}
                        </Typography>
                        <SectionPreview
                            key={section.sectionKey}
                            section={section}
                            index={index}
                            isEditMode={isEditMode}
                            setSections={setSections}
                            setIsChanged={setIsChanged}
                        />
                    </Container>
                );
            })}
        </Box>
    );
};

EditableSectionBlack.propTypes = templateProps;

export default EditableSectionBlack;
