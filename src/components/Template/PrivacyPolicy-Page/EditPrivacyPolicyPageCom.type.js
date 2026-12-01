import PropTypes from "prop-types";

export const subtopicShape = PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
});

export const topicShape = PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    subtopics: PropTypes.arrayOf(subtopicShape),
});

export const templateProps = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool.isRequired,
    isLoading: PropTypes.bool.isRequired,
    componentContent: PropTypes.object,
    tempComponentContent: PropTypes.object,
    topics: PropTypes.arrayOf(topicShape),
    handelValueChange: PropTypes.func.isRequired,
    handleRestoreDefault: PropTypes.func.isRequired,
    handleAddTopic: PropTypes.func.isRequired,
    handleTopicChange: PropTypes.func.isRequired,
    handleRemoveTopic: PropTypes.func.isRequired,
    handleAddSubtopic: PropTypes.func.isRequired,
    handleSubtopicChange: PropTypes.func.isRequired,
    handleRemoveSubtopic: PropTypes.func.isRequired,
    renderSectionManager: PropTypes.func.isRequired,
};

export const indexProps = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool.isRequired,
};

