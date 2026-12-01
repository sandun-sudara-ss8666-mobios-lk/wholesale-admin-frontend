import {
    forwardRef,
    lazy,
    Suspense,
    useCallback,
    useEffect,
    useImperativeHandle,
    useState,
} from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import TemplateService from "../../../service/TemplateService.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import PageSkeleton from "../component/PageSkeleton.jsx";
import { indexProps } from "./EditTermsPageCom.type.js";
import {
    DEFAULT_TERMS_CONTENT,
    DEFAULT_TERMS_TOPICS,
} from "./defaultTermsData.js";
import TermsSectionManager from "./component/TermsSectionManager.jsx";

const components = {
    default: lazy(() => import("./template/EditTermsPageCom.default.jsx")),
    black: lazy(() => import("./template/EditTermsPageCom.black.jsx")),
    modern: lazy(() => import("./template/EditTermsPageCom.modern.jsx")),
    classic: lazy(() => import("./template/EditTermsPageCom.classic.jsx")),
    minimalist: lazy(() => import("./template/EditTermsPageCom.minimalist.jsx")),
};

const EditTermsPageCom = forwardRef(({ selectedColorPalette, isEditMode }, ref) => {
    const authUser = useSelector((state) => state.auth?.userData);
    const vendorId = authUser?.id || authUser?.vendor_id || authUser?.shop?.id;
    const { templateId } = useParams();

    const [componentContent, setComponentContent] = useState(DEFAULT_TERMS_CONTENT);
    const [tempComponentContent, setTempComponentContent] = useState(DEFAULT_TERMS_CONTENT);
    const [topics, setTopics] = useState(DEFAULT_TERMS_TOPICS);
    const [tempTopics, setTempTopics] = useState(DEFAULT_TERMS_TOPICS);
    const [isLoading, setIsLoading] = useState(false);
    const [isChanged, setIsChanged] = useState(false);

    // --- Core API Save Function ---
    const savePageContent = async (contentToSave, topicsToSave) => {
        if (!vendorId) {
            console.error("Cannot save Terms page: vendorId is missing");
            return {
                isSuccess: false,
                message: "Vendor identification is missing",
                name: "Terms & Conditions",
            };
        }

        const resolvedContent = contentToSave || tempComponentContent;
        const resolvedTopics = topicsToSave || tempTopics;

        const pageContent = [
            {
                type: "Main",
                props: resolvedContent,
                settings: {},
            },
            {
                type: "Topics",
                props: {
                    topics: resolvedTopics,
                },
            },
        ];

        try {
            const response = await TemplateService.templateSave({
                name: "Terms_Page",
                path: "terms-and-conditions",
                vendor_id: vendorId,
                preview_image: null,
                components: pageContent,
                template_id: templateId || undefined,
            });

            const isSuccess =
                response?.status === 200 ||
                response?.status === 201 ||
                response?.data?.status === 200 ||
                response?.data?.status === 201 ||
                response?.data?.success === true;

            if (isSuccess) {
                setIsChanged(false);
                setComponentContent(resolvedContent);
                setTopics(resolvedTopics);
                return {
                    isSuccess: true,
                    message: "Terms & Conditions saved successfully",
                    name: "Terms & Conditions",
                };
            } else {
                return {
                    isSuccess: false,
                    message: response?.data?.message || "Failed to save Terms & Conditions",
                    name: "Terms & Conditions",
                };
            }
        } catch (err) {
            console.error("Terms & Conditions save error:", err);
            return {
                isSuccess: false,
                message: err.message || "An error occurred while saving Terms & Conditions",
                name: "Terms & Conditions",
            };
        }
    };

    const handleSaveChanges = async () => {
        setComponentContent(tempComponentContent);
        setTopics(tempTopics);
        return await savePageContent(tempComponentContent, tempTopics);
    };

    const handleCancelChanges = () => {
        setTempComponentContent(componentContent);
        setTempTopics(topics);
        setIsChanged(false);
    };

    const handelValueChange = (field, value) => {
        setTempComponentContent((prev) => ({
            ...prev,
            [field]: value,
        }));
        setIsChanged(true);
    };

    const handleRestoreDefault = (field) => {
        setTempComponentContent((prev) => ({
            ...prev,
            [field]: DEFAULT_TERMS_CONTENT[field],
        }));
        setIsChanged(true);
    };

    // --- Topic & Subtopic Handlers ---
    const handleAddTopic = () => {
        const newTopic = {
            id: `topic-${Date.now()}`,
            title: `${tempTopics.length + 1}. New Topic`,
            description: "",
            subtopics: [],
        };
        setTempTopics((prev) => [...prev, newTopic]);
        setIsChanged(true);
    };

    const handleTopicChange = (topicId, field, value) => {
        setTempTopics((prev) =>
            prev.map((t) => (t.id === topicId ? { ...t, [field]: value } : t))
        );
        setIsChanged(true);
    };

    const handleRemoveTopic = (topicId) => {
        setTempTopics((prev) => prev.filter((t) => t.id !== topicId));
        setIsChanged(true);
    };

    const handleAddSubtopic = (topicId) => {
        setTempTopics((prev) =>
            prev.map((t) => {
                if (t.id !== topicId) return t;
                const existing = t.subtopics || [];
                const newSub = {
                    id: `sub-${Date.now()}-${existing.length + 1}`,
                    title: `Subtopic ${existing.length + 1}`,
                    description: "",
                };
                return {
                    ...t,
                    subtopics: [...existing, newSub],
                };
            })
        );
        setIsChanged(true);
    };

    const handleSubtopicChange = (topicId, subtopicId, field, value) => {
        setTempTopics((prev) =>
            prev.map((t) => {
                if (t.id !== topicId) return t;
                return {
                    ...t,
                    subtopics: (t.subtopics || []).map((sub) =>
                        sub.id === subtopicId ? { ...sub, [field]: value } : sub
                    ),
                };
            })
        );
        setIsChanged(true);
    };

    const handleRemoveSubtopic = (topicId, subtopicId) => {
        setTempTopics((prev) =>
            prev.map((t) => {
                if (t.id !== topicId) return t;
                return {
                    ...t,
                    subtopics: (t.subtopics || []).filter((sub) => sub.id !== subtopicId),
                };
            })
        );
        setIsChanged(true);
    };

    // --- Fetch from API ---
    const fetchPageContent = useCallback(async () => {
        if (!vendorId) {
            console.warn("No vendorId available to fetch Terms page");
            return;
        }

        try {
            setIsLoading(true);
            const response = await TemplateService.templateView({
                vendor_id: vendorId,
                path: "terms-and-conditions",
            });

            const isSuccess =
                response?.status === 200 ||
                response?.status === 201 ||
                response?.data?.status === 200 ||
                response?.data?.status === 201;

            if (isSuccess && response.data) {
                const dataObj = response.data.data || response.data;
                const fetchedComponents = Array.isArray(dataObj)
                    ? dataObj
                    : dataObj.components || [];

                const main = fetchedComponents.find((c) => c.type === "Main")?.props;
                const topicsComponent = fetchedComponents.find(
                    (c) => c.type === "Topics" || c.type === "Sections" || c.type === "Terms"
                );
                const rawTopics =
                    topicsComponent?.props?.topics ||
                    topicsComponent?.props?.sections ||
                    [];

                const normalizedTopics = (Array.isArray(rawTopics) ? rawTopics : []).map(
                    (item, idx) => ({
                        id: item.id || `topic-${idx + 1}-${Date.now()}`,
                        title: item.title || item.label || "",
                        description: item.description ?? item.content ?? "",
                        subtopics: (Array.isArray(item.subtopics) ? item.subtopics : []).map(
                            (sub, sIdx) => ({
                                id: sub.id || `sub-${idx + 1}-${sIdx + 1}-${Date.now()}`,
                                title: sub.title || sub.label || "",
                                description: sub.description ?? sub.content ?? "",
                            })
                        ),
                    })
                );

                const resolvedContent = main
                    ? { ...DEFAULT_TERMS_CONTENT, ...main }
                    : DEFAULT_TERMS_CONTENT;

                setComponentContent(resolvedContent);
                setTempComponentContent(resolvedContent);
                setTopics(normalizedTopics);
                setTempTopics(normalizedTopics);
            } else {
                setComponentContent(DEFAULT_TERMS_CONTENT);
                setTempComponentContent(DEFAULT_TERMS_CONTENT);
                setTopics(DEFAULT_TERMS_TOPICS);
                setTempTopics(DEFAULT_TERMS_TOPICS);
            }
        } catch (e) {
            console.error("Error fetching Terms page content:", e);
            setComponentContent(DEFAULT_TERMS_CONTENT);
            setTempComponentContent(DEFAULT_TERMS_CONTENT);
            setTopics(DEFAULT_TERMS_TOPICS);
            setTempTopics(DEFAULT_TERMS_TOPICS);
        } finally {
            setIsLoading(false);
        }
    }, [vendorId]);

    useImperativeHandle(ref, () => ({
        getContent: async () => {
            if (!isChanged) {
                return {
                    isSuccess: true,
                    message: "No changes to save in Terms & Conditions page",
                    name: "Terms & Conditions",
                };
            }
            return await savePageContent(tempComponentContent, tempTopics);
        },
        handleSaveChanges,
        handleCancelChanges,
        changeIsChanged: (changed) => setIsChanged(changed),
    }));

    useEffect(() => {
        fetchPageContent();
    }, [fetchPageContent]);

    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;

    const renderSectionManager = () => (
        <TermsSectionManager
            topics={tempTopics}
            handleAddTopic={handleAddTopic}
            handleTopicChange={handleTopicChange}
            handleRemoveTopic={handleRemoveTopic}
            handleAddSubtopic={handleAddSubtopic}
            handleSubtopicChange={handleSubtopicChange}
            handleRemoveSubtopic={handleRemoveSubtopic}
            selectedColorPalette={selectedColorPalette}
        />
    );

    return (
        <>
            {isLoading ? (
                <PageSkeleton />
            ) : (
                <Suspense fallback={<PageSkeleton />}>
                    <SelectedComponent
                        selectedColorPalette={selectedColorPalette}
                        isEditMode={isEditMode}
                        isLoading={isLoading}
                        componentContent={componentContent}
                        tempComponentContent={tempComponentContent}
                        topics={isEditMode ? tempTopics : topics}
                        handelValueChange={handelValueChange}
                        handleRestoreDefault={handleRestoreDefault}
                        handleAddTopic={handleAddTopic}
                        handleTopicChange={handleTopicChange}
                        handleRemoveTopic={handleRemoveTopic}
                        handleAddSubtopic={handleAddSubtopic}
                        handleSubtopicChange={handleSubtopicChange}
                        handleRemoveSubtopic={handleRemoveSubtopic}
                        renderSectionManager={renderSectionManager}
                    />
                </Suspense>
            )}
        </>
    );
});

EditTermsPageCom.displayName = "EditTermsPageCom";

EditTermsPageCom.propTypes = indexProps;

export default EditTermsPageCom;
