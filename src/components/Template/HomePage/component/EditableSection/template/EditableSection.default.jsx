import {Box, Typography ,Container} from "@mui/material";

import {templateProps} from "../EditableSection.type.js";
import PromotionsSection from "../../PromotionsSection.jsx";
import ProductSection from "../../ProductSection.jsx";
import VideoSection from "../../VideoSection.jsx";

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

const EditableSectionDefault = ({sections, isEditMode, setSections, setIsChanged}) => {
    const safeSections = Array.isArray(sections) ? sections : [];

    return (
        <Box>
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

EditableSectionDefault.propTypes = templateProps;

export default EditableSectionDefault;
