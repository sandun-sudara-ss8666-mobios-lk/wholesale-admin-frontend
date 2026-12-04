import Swal from 'sweetalert2';

const COLORS = {
    CONFIRM: '#2FB6CE',
    CANCEL: '#C70000'
};

const ensureTopZIndex = () => {
    const container = Swal.getContainer();
    if (container) {
        container.style.zIndex = '2000';
    }
};

const AlterMixin = Swal.mixin({
    toast: true,
    position: 'bottom-right',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
        ensureTopZIndex();
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
    }
});

const ConfirmMixin = Swal.mixin({
    confirmButtonColor: COLORS.CONFIRM,
    cancelButtonColor: COLORS.CANCEL,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes',
    cancelButtonText: 'Cancel',
    didOpen: () => {
        ensureTopZIndex();
    }
});

export const showAlterToast = async ({icon, title, ...rest}) => {
    return AlterMixin.fire({
        icon: icon,
        title: title,
        ...rest
    });
};

export const confirmDialog = async ({
                                        title = 'Are you sure?',
                                        text = '',
                                        icon = 'warning',
                                        confirmButtonText = 'Yes',
                                        cancelButtonText = 'Cancel',
                                        ...rest
                                    } = {}) => {
    return ConfirmMixin.fire({
        title,
        text,
        icon,
        confirmButtonText,
        cancelButtonText,
        ...rest
    });
};

export {AlterMixin, ConfirmMixin};
export default Swal;