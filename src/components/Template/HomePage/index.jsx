import React, {forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useState} from "react";
import {Box} from "@mui/material";
import {useSelector} from "react-redux";
import {useParams} from "react-router-dom";
import TemplateService from "../../../service/TemplateService.js";
import {apiPost} from "../../../api/apiManager.js";
import ImageService from "../../../service/ImageService.js";
import {isObject} from "lodash";
import {
  createDefaultBannerData,
  createDefaultFeaturesData,
  createDefaultFooterData,
  createDefaultHeaderData,
  getDefaultSections,
  normalizeFeaturesData,
  normalizeFooterData,
} from "./homePageDefaults.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import {indexProps} from "./EditHomeCom.type.js";
import {getLogoImageName} from "../../../utils/logoSettings.js";
import {
  getTemplateDefaultBannerHeight,
  normalizeResponsiveBanners,
  normalizeResponsiveHeight,
} from "./utils/responsiveBanner.js";

const components = {
  default: lazy(() => import("./template/EditHomeCom.default.jsx")),
  black: lazy(() => import("./template/EditHomeCom.black.jsx")),
  modern: lazy(() => import("./template/EditHomeCom.modern.jsx")),
  classic: lazy(() => import("./template/EditHomeCom.classic.jsx")),
  minimalist: lazy(() => import("./template/EditHomeCom.minimalist.jsx")),
};

const DEFAULT_FEATURE_POSITION_VERSION = 1;

const EditHomeCom = forwardRef(({
  selectedColorPalette,
  isEditMode,
}, ref) => {
  const {templateId} = useParams();
  const templateName = getTemplateName(templateId);
  const defaultFeaturePosition =
    templateName === "default" ? "above_footer" : "below_banner";
  const defaultDesktopHeight = getTemplateDefaultBannerHeight(templateName);
  const userData = useSelector((state) => state.auth?.userData);
  const vendorId = userData?.role === "vendor"
    ? (userData.roleType === "sub-vendor" ? userData.main_vendor?.id : userData.id)
    : userData?.id;
  const shopId = userData?.shop?.id;
  const allThemeData = useSelector((state) => state.basic);
  const centralLogoName = getLogoImageName(allThemeData?.logoSettings);
  const [isChanged, setIsChanged] = useState(false);
  const [headerData, setHeaderData] = useState(createDefaultHeaderData);
  const [bannerData, setBannerData] = useState(() => createDefaultBannerData(defaultDesktopHeight));
  const [featuresData, setFeaturesData] = useState(() =>
    createDefaultFeaturesData(defaultFeaturePosition)
  );
  const [footerData, setFooterData] = useState(createDefaultFooterData);
  const [sections, setSections] = useState(getDefaultSections);
  const headerRef = React.useRef(null);
  const bannerRef = React.useRef(null);
  const featuresRef = React.useRef(null);
  const footerRef = React.useRef(null);

  const saveImage = async ({file, type}) => {
    try {
      const formDataLogo = new FormData();
      formDataLogo.append("file", file);
      formDataLogo.append("type", type);

      const responseLogo = await apiPost({
        path: `/media/upload`,
        requestBody: formDataLogo,
        headers: {"Content-Type": "multipart/form-data"},
      });

      if (responseLogo?.data?.status === 201 && responseLogo.data?.data) {
        return responseLogo.data.data;
      } else {
        return null;
      }
    } catch (e) {
      console.log(e);
    }
  };

  useImperativeHandle(ref, () => ({
    changeIsChanged: (changed) => setIsChanged(changed),
    handleSaveChanges: async () => {
      console.log("home page save changes called");
      try {
        if (
          headerRef &&
          headerRef.current &&
          typeof headerRef.current.handleSave === "function"
        ) {
          await Promise.resolve(headerRef.current.handleSave());
        }
      } catch (err) {
        console.error("Error saving header via headerRef:", err);
      }

      try {
        if (
          bannerRef &&
          bannerRef.current &&
          typeof bannerRef.current.handleSave === "function"
        ) {
          await Promise.resolve(bannerRef.current.handleSave());
          setIsChanged(true);
        }
      } catch (err) {
        console.error("Error saving banner via bannerRef:", err);
      }

      try {
        if (
          featuresRef &&
          featuresRef.current &&
          typeof featuresRef.current.handleSave === "function"
        ) {
          await Promise.resolve(featuresRef.current.handleSave());
        }
      } catch (err) {
        console.error("Error saving features via featuresRef:", err);
      }

      try {
        if (
          footerRef &&
          footerRef.current &&
          typeof footerRef.current.handleSave === "function"
        ) {
          const savedFooter = await Promise.resolve(footerRef.current.handleSave());
          if (savedFooter) {
            setFooterData(savedFooter);
            setIsChanged(true);
          }
        }
      } catch (err) {
        console.error("Error saving footer via footerRef:", err);
      }
    },
    handleCancelChanges: () => {
      headerRef.current && headerRef.current.handleCancelChanges();
      bannerRef.current && bannerRef.current.handleCancel();
      featuresRef.current && featuresRef.current.handleCancel();
      footerRef.current && footerRef.current.handleCancel();
    },
    getContent: async () => {
      if (!isChanged) {
        console.log("No changes to save. in Home page");
        return {
          isSuccess: true,
          message: "No changes to save. in Home page",
          name: "Home page",
        };
      }

      try {
        let latestFooter = footerData;
        if (
          footerRef &&
          footerRef.current &&
          typeof footerRef.current.getContent === "function"
        ) {
          try {
            const footerResult = await Promise.resolve(footerRef.current.getContent());
            if (footerResult) {
              latestFooter = footerResult;
            }
          } catch (footerErr) {
            console.error("Error getting footer content via footerRef:", footerErr);
          }
        }

        const currentHeaderData = headerData ?? createDefaultHeaderData();
        const currentBannerData =
          (bannerRef?.current &&
          typeof bannerRef.current.getTempBannerData === "function"
            ? bannerRef.current.getTempBannerData()
            : null) ??
          bannerData ??
          createDefaultBannerData();
        const currentFooterData = normalizeFooterData(latestFooter ?? createDefaultFooterData());
        const currentFeaturesData = normalizeFeaturesData(
          featuresData,
          defaultFeaturePosition
        );

        let headerLogoUrl = centralLogoName || currentHeaderData?.logo || null;
        try {
          if (!centralLogoName && currentHeaderData?.logo && currentHeaderData.logo.file instanceof File) {
            const logoFormData = new FormData();
            logoFormData.append("file", currentHeaderData.logo.file);
            logoFormData.append("type", "logo");
            const logoResponse = await apiPost({
              path: "/media/upload",
              requestBody: logoFormData,
              headers: {"Content-Type": "multipart/form-data"},
            });
            if (
              logoResponse?.data?.status === 201 ||
              logoResponse?.status === 201
            ) {
              headerLogoUrl = logoResponse.data.data;
            }
          } else if (!centralLogoName && currentHeaderData?.logo && typeof currentHeaderData.logo === "object") {
            headerLogoUrl =
              currentHeaderData.logo.name || currentHeaderData.logo.preview || headerLogoUrl;
          }
        } catch (err) {
          console.error("Error uploading header logo:", err);
        }

        const featuresPayload = [];
        for (const f of currentFeaturesData) {
          let finalIconSrc = f?.iconSrc?.file ?? null;
          if (isObject(finalIconSrc)) {
            const uploaded = await ImageService.uploadImage({
              file: finalIconSrc,
              type: "logo",
            });
            if (uploaded) {
              finalIconSrc = ImageService.getImage({
                name: uploaded,
                type: "logo",
              });
            } else {
              finalIconSrc = null;
            }
          }
          featuresPayload.push({
            title: f?.title ?? "",
            description: f?.description ?? f?.subText ?? f?.about ?? "",
            icon: f?.icon ?? "",
            iconSrc: finalIconSrc,
            link: f?.link ?? "#",
          });
        }

        const safeSections = Array.isArray(sections) ? [...sections] : [];
        const savedSections = await Promise.all(
          safeSections.map(async (sec) => {
            if (sec.type === "PROMOTION") {
              const images = await Promise.all(
                (sec?.props?.images || []).map(async (img) => {
                  if (img && img.file instanceof File) {
                    return await saveImage({file: img.file, type: "promotion"});
                  }
                  return img;
                })
              );
              return {
                ...sec,
                props: {
                  ...sec.props,
                  images,
                },
              };
            }

            if (sec.type === "VIDEO") {
              const validVideos = (sec?.props?.videos || []).filter(
                (v) => Boolean(v?.url && typeof v.url === "string" && v.url.trim())
              );

              const videos = await Promise.all(
                validVideos.map(async (video) => {
                  let customImage = video.customImage;
                  if (video.customImage && typeof video.customImage === "object" && video.customImage.file instanceof File) {
                    customImage = await saveImage({file: video.customImage.file, type: "promotion"});
                  } else if (video.file instanceof File) {
                    customImage = await saveImage({file: video.file, type: "promotion"});
                  }
                  return {
                    id: video.id || Date.now(),
                    url: video.url.trim(),
                    title: video.title ? video.title.trim() : "",
                    customImage: typeof customImage === "string" ? customImage : (video.customImage?.name || video.customImage || null),
                    thumbnail: video.thumbnail || "",
                  };
                })
              );
              return {
                ...sec,
                props: {
                  ...sec.props,
                  videos,
                },
              };
            }

            return sec;
          })
        );

        const homePageContent = [
          {
            type: "Header",
            settings: {
              showLogo: currentHeaderData?.showLogo ?? true,
              showLogoText: currentHeaderData?.showLogoText ?? false,
              showAllCategories: currentHeaderData?.showAllCategories ?? false,
              showNavigation: currentHeaderData?.showNavigation ?? false,
              showTopBar: currentHeaderData?.showTopBar ?? true,
              navLayout: currentHeaderData?.navLayout ?? "categories-right",
              allCategoriesText: currentHeaderData?.allCategoriesText || "All Categories",
              style: currentHeaderData?.style ?? "modern",
              position: currentHeaderData?.position ?? "sticky",
              alignment: currentHeaderData?.alignment ?? "center",
              categoryPosition: currentHeaderData?.categoryPosition ?? "left",
              showCategorySidebar: currentHeaderData?.showCategorySidebar ?? true,
              maxVisibleNavItems: currentHeaderData?.maxVisibleNavItems ?? 3,
              moreMenuLabel: currentHeaderData?.moreMenuLabel || "More",
            },
            props: {
              topBar: {
                logo: headerLogoUrl,
                logoText: currentHeaderData?.logoText,
                showLogoText: currentHeaderData?.showLogoText ?? false,
                loginText: currentHeaderData?.loginText,
                cartText: currentHeaderData?.cartText,
                elementsOrder: currentHeaderData?.elementsOrder,
                maxVisibleNavItems: currentHeaderData?.maxVisibleNavItems ?? 3,
                moreMenuLabel: currentHeaderData?.moreMenuLabel || "More",
              },
              navItems: (Array.isArray(currentHeaderData?.navItems) ? currentHeaderData.navItems : []).map(
                (item) => ({
                  name: item?.name,
                  path: item?.path,
                  visible: item?.visible ?? false,
                  isCustomPage: item?.isCustomPage || false,
                })
              ),
            },
          },
          {
            type: "Banner",
            settings: (() => {
              const responsiveHeight = normalizeResponsiveHeight(currentBannerData, defaultDesktopHeight);
              return {
                showBanner: currentBannerData?.showBanner ?? true,
                autoPlay: currentBannerData?.autoPlay ?? false,
                autoPlayInterval: currentBannerData?.autoPlayInterval,
                borderRadius: currentBannerData?.borderRadius ?? 20,
                showIndicators: currentBannerData?.showIndicators ?? true,
                height: responsiveHeight.desktop,
                responsiveHeight,
                style: currentBannerData?.style ?? "modern",
                alignment: currentBannerData?.alignment ?? "center",
                position: currentBannerData?.position ?? "center",
                showTextSection: currentBannerData?.showTextSection ?? true,
                textPosition: currentBannerData?.textPosition ?? "left",
                layoutStyle: currentBannerData?.layoutStyle ?? "split",
              };
            })(),
            props: (() => {
              const responsiveHeight = normalizeResponsiveHeight(currentBannerData, defaultDesktopHeight);
              const responsiveBanners = normalizeResponsiveBanners(currentBannerData);
              const fullBannersList =
                (Array.isArray(currentBannerData?.banners) && currentBannerData.banners.length > 0)
                  ? currentBannerData.banners
                  : (Array.isArray(bannerData?.banners) && bannerData.banners.length > 0)
                  ? bannerData.banners
                  : [];
              return {
                banners: fullBannersList,
                responsiveBanners,
                responsiveHeight,
                title: currentBannerData?.title || null,
                subtitle: currentBannerData?.subtitle || null,
                height: responsiveHeight.desktop,
                showTextSection: currentBannerData?.showTextSection ?? true,
                textPosition: currentBannerData?.textPosition ?? "left",
                layoutStyle: currentBannerData?.layoutStyle ?? "split",
              };
            })(),
          },
          {
            type: "Features",
            settings: {
              style: "modern",
              alignment: "center",
              position: currentFeaturesData?.position || featuresData?.position || defaultFeaturePosition,
              ...(templateName === "default" && {
                defaultFeaturePositionVersion: DEFAULT_FEATURE_POSITION_VERSION,
              }),
            },
            props: {
              features: featuresPayload,
              position: currentFeaturesData?.position || featuresData?.position || defaultFeaturePosition,
            },
          },
          {
            type: "Sections",
            sections: savedSections,
          },
          {
            type: "Footer",
            settings: {
              style: currentFooterData?.style ?? "modern",
              alignment: currentFooterData?.alignment ?? "left",
              showNewsletter: currentFooterData?.showNewsletter ?? true,
            },
            props: {
              footer: {
                logo: centralLogoName || currentFooterData?.logo || null,
                aboutText: currentFooterData?.aboutText ?? null,
                columns: currentFooterData?.columns ?? [],
                copyright: currentFooterData?.copyright ?? null,
              },
            },
          },
        ];

        const response = await TemplateService.templateSave({
          name: "Home_page",
          path: "home",
          vendor_id: vendorId,
          preview_image: null,
          components: homePageContent,
        });
        if (response.status === 201 || response.status === 200) {
          setIsChanged(false);
          return {
            isSuccess: true,
            message: "Home page content saved successfully",
            name: "Home page",
          };
        } else {
          return {
            isSuccess: false,
            message: "Home page content save unsuccessful",
            name: "Home page",
          };
        }
      } catch (error) {
        console.error("Error building Home page content:", error);
        return {
          isSuccess: false,
          message: "Home page content save unsuccessful",
          name: "Home page",
        };
      }
    },
  }));

  const setHeaderDataWithChange = (data) => {
    setHeaderData(data);
    setIsChanged(true);
  };

  const setBannerDataWithChange = (data) => {
    setBannerData(data);
    setIsChanged(true);
  };

  const setFeaturesDataWithChange = (data) => {
    setFeaturesData(data);
    setIsChanged(true);
  };

  const setFooterDataWithChange = (data) => {
    setFooterData(data);
    setIsChanged(true);
  };

  const setDefaultPageContent = (initialBanners = []) => {
    setHeaderData(createDefaultHeaderData());
    const defaultBanner = createDefaultBannerData(defaultDesktopHeight);
    if (Array.isArray(initialBanners) && initialBanners.length > 0) {
      defaultBanner.banners = initialBanners;
    }
    setBannerData(defaultBanner);
    setFeaturesData(createDefaultFeaturesData(defaultFeaturePosition));
    setFooterData(createDefaultFooterData());
    setSections(getDefaultSections());
  };

  const fetchPageContent = async () => {
    let apiBannerList = [];
    try {
      try {
        if (vendorId || shopId) {
          const bannerRes = await TemplateService.getBanners({ shop_id: shopId, vendor_id: vendorId });
          const items = bannerRes?.data?.data?.data;
          if (Array.isArray(items)) {
            apiBannerList = items
              .filter((item) => item?.banner_image)
              .map((item) => ({
                ...item,
                image: TemplateService.getBannerImageUrl(item.banner_image),
              }));
          }
        }
      } catch (bErr) {
        console.warn("Could not load /shop-banner/list in HomePage:", bErr);
      }

      const response = await TemplateService.templateView({
        vendor_id: vendorId,
        path: "home",
      });
      if ((response.status === 200 || response.status === 201) && response.data?.data?.components) {
        const components = response.data.data.components;
        const headerComp = components.find((c) => c.type === "Header");
        const bannerComp = components.find((c) => c.type === "Banner");
        const featuresComp = components.find((c) => c.type === "Features");
        const footerComp = components.find((c) => c.type === "Footer");
        const sectionsComp = components.find((c) => c.type === "Sections");

        const defaultHeaderData = createDefaultHeaderData();
        const mappedHeader = {
          navItems: headerComp?.props.navItems ?? defaultHeaderData.navItems,
          navLayout: headerComp?.settings?.navLayout ?? defaultHeaderData.navLayout,
          logo: headerComp?.props?.topBar?.logo ?? defaultHeaderData.logo,
          style: headerComp?.settings?.style ?? defaultHeaderData.style,
          cartText: headerComp?.props?.topBar?.cartText ?? defaultHeaderData.cartText,
          logoText: headerComp?.props?.topBar?.logoText ?? defaultHeaderData.logoText,
          showLogoText:
            typeof headerComp?.settings?.showLogoText === "boolean"
              ? headerComp.settings.showLogoText
              : typeof headerComp?.props?.topBar?.showLogoText === "boolean"
              ? headerComp.props.topBar.showLogoText
              : Boolean(headerComp?.props?.topBar?.logoText),
          position: headerComp?.settings?.position ?? defaultHeaderData.position,
          alignment: headerComp?.settings?.alignment ?? defaultHeaderData.alignment,
          loginText: headerComp?.props?.topBar?.loginText ?? defaultHeaderData.loginText,
          showTopBar: headerComp?.settings?.showTopBar ?? defaultHeaderData.showTopBar,
          showNavigation: headerComp?.settings?.showNavigation ?? defaultHeaderData.showNavigation,
          showAllCategories: headerComp?.settings?.showAllCategories ?? defaultHeaderData.showAllCategories,
          allCategoriesText: headerComp?.settings?.allCategoriesText ?? defaultHeaderData.allCategoriesText,
          categoryPosition: headerComp?.settings?.categoryPosition ?? defaultHeaderData.categoryPosition ?? "left",
          showCategorySidebar: headerComp?.settings?.showCategorySidebar ?? defaultHeaderData.showCategorySidebar ?? true,
          maxVisibleNavItems: headerComp?.settings?.maxVisibleNavItems ?? headerComp?.props?.topBar?.maxVisibleNavItems ?? defaultHeaderData.maxVisibleNavItems,
          moreMenuLabel: headerComp?.settings?.moreMenuLabel ?? headerComp?.props?.topBar?.moreMenuLabel ?? defaultHeaderData.moreMenuLabel,
        };
        setHeaderData(mappedHeader);

        const defaultBannerData = createDefaultBannerData(defaultDesktopHeight);
        const loadedHeight = bannerComp?.settings?.height ?? bannerComp?.props?.height ?? defaultBannerData.height;
        const loadedResponsiveHeight = normalizeResponsiveHeight(
          {
            height: loadedHeight,
            responsiveHeight: bannerComp?.settings?.responsiveHeight ?? bannerComp?.props?.responsiveHeight,
          },
          defaultDesktopHeight
        );
        const loadedResponsiveBanners = normalizeResponsiveBanners({
          responsiveBanners: bannerComp?.props?.responsiveBanners ?? bannerComp?.settings?.responsiveBanners,
        });

        const existingBanners = Array.isArray(bannerComp?.props?.banners) ? bannerComp.props.banners : [];
        const resolvedBanners =
          apiBannerList.length > 0
            ? apiBannerList
            : existingBanners.length > 0
            ? existingBanners
            : [];

        setBannerData({
          showBanner: bannerComp?.settings?.showBanner ?? defaultBannerData.showBanner,
          autoPlay: bannerComp?.settings?.autoPlay ?? defaultBannerData.autoPlay,
          autoPlayInterval: bannerComp?.settings?.autoPlayInterval ?? defaultBannerData.autoPlayInterval,
          borderRadius: bannerComp?.settings?.borderRadius ?? defaultBannerData.borderRadius,
          height: loadedResponsiveHeight.desktop,
          responsiveHeight: loadedResponsiveHeight,
          responsiveBanners: loadedResponsiveBanners,
          showIndicators: bannerComp?.settings?.showIndicators ?? defaultBannerData.showIndicators,
          allCategoriesText: bannerComp?.settings?.allCategoriesText ?? defaultBannerData.allCategoriesText,
          style: bannerComp?.settings?.style ?? defaultBannerData.style,
          alignment: bannerComp?.settings?.alignment ?? defaultBannerData.alignment,
          position: bannerComp?.settings?.position ?? defaultBannerData.position,
          layoutStyle: bannerComp?.settings?.layoutStyle ?? bannerComp?.props?.layoutStyle ?? "split",
          banners: resolvedBanners,
          title: bannerComp?.props?.title ?? defaultBannerData.title,
          subtitle: bannerComp?.props?.subtitle ?? defaultBannerData.subtitle,
          showTextSection: bannerComp?.settings?.showTextSection ?? bannerComp?.props?.showTextSection ?? defaultBannerData.showTextSection,
          textPosition: bannerComp?.settings?.textPosition ?? bannerComp?.props?.textPosition ?? defaultBannerData.textPosition,
        });

        const featureProps = featuresComp?.props || {};
        const featureSettings = featuresComp?.settings || {};
        const savedFeaturePosition =
          featureSettings?.position ||
          featureProps?.position ||
          featureProps?.features?.position;
        const needsDefaultPositionMigration =
          templateName === "default" &&
          featuresComp &&
          featureSettings?.defaultFeaturePositionVersion !==
            DEFAULT_FEATURE_POSITION_VERSION;
        const featurePosition = needsDefaultPositionMigration
          ? defaultFeaturePosition
          : savedFeaturePosition || defaultFeaturePosition;
        const normalizedFeatures = normalizeFeaturesData(
          featureProps.features,
          featurePosition
        );
        normalizedFeatures.position = featurePosition;
        setFeaturesData(normalizedFeatures);
        if (needsDefaultPositionMigration) {
          setIsChanged(true);
        }

        const fd = footerComp?.props?.footer || footerComp?.props || {};
        const normalizedFooter = normalizeFooterData({
          logo: fd?.logo,
          aboutText: fd?.aboutText,
          columns: fd?.columns,
          copyright: fd?.copyright,
          style: footerComp?.settings?.style,
          alignment: footerComp?.settings?.alignment,
          showNewsletter: footerComp?.settings?.showNewsletter,
        });
        setFooterData(normalizedFooter);

        setSections(
          sectionsComp?.sections?.map((section, idx) => ({
            sectionKey: section.sectionKey || `${section.type}-${idx}-${Date.now()}`,
            title: section.title,
            type: section.type,
            alignment: section.alignment || "left",
            style: section.style || "modern",
            props: section.props || {},
          })) ?? getDefaultSections()
        );
      } else {
        setDefaultPageContent(apiBannerList);
      }
    } catch (error) {
      console.log(error);
      setDefaultPageContent(apiBannerList);
    }
  };

  useEffect(() => {
    fetchPageContent();
  }, []);

  const SelectedComponent = components[templateName] || components.default;

  return (
    <Suspense fallback={<Box sx={{minHeight: "100vh"}} />}>
      <SelectedComponent
        selectedColorPalette={selectedColorPalette}
        isEditMode={isEditMode}
        headerData={headerData}
        setHeaderData={setHeaderDataWithChange}
        bannerData={bannerData}
        setBannerData={setBannerDataWithChange}
        featuresData={featuresData}
        setFeaturesData={setFeaturesDataWithChange}
        footerData={footerData}
        setFooterData={setFooterDataWithChange}
        sections={sections}
        setSections={setSections}
        setIsChanged={setIsChanged}
        headerRef={headerRef}
        bannerRef={bannerRef}
        featuresRef={featuresRef}
        footerRef={footerRef}
        onRequestCreatePage={() => {
          window.dispatchEvent(new CustomEvent("open-create-page-modal"));
        }}
      />
    </Suspense>
  );
});

EditHomeCom.displayName = "EditHomeCom";

EditHomeCom.propTypes = indexProps;

EditHomeCom.defaultProps = {
  selectedColorPalette: null,
  isEditMode: false,
};

export default EditHomeCom;
