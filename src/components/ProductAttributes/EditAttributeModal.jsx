import {useEffect, useState} from 'react';
import PropTypes from 'prop-types';
import {Box, Button, Grid, Modal, Typography} from '@mui/material';
import {useForm} from 'react-hook-form';
import MTextField from '../MarketTextField/MTextField';
import {apiPost} from '../../api/apiManager';
import {showAlterToast} from '../../utils/swalHelper.js';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: 'calc(100vw - 24px)', sm: '80%', md: '60%' },
  maxWidth: 'calc(100vw - 24px)',
  maxHeight: 'calc(100vh - 24px)',
  overflowY: 'auto',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: { xs: 2.5, sm: 4 },
  borderRadius: 2,
};

function EditAttributeModal({ open, handleClose, attribute, onUpdate }) {
  const { control, handleSubmit, reset, setValue } = useForm();
  const [uploadedFile, setUploadedFile] = useState(null);

  useEffect(() => {
    if (attribute) {
      setValue('name', attribute.name);
    }
  }, [attribute, setValue]);

  const handleReset = () => {
    reset();
    setUploadedFile(null);
  };

  const onSave = async (data) => {
    const attributeData = { ...data, image: uploadedFile };
    try {
      const response = await apiPost({
        path: '/attribute/update',
        requestBody: { id: attribute.id, ...attributeData },
      });
      
      if (response.status === 200 || response.status === 201) {
        onUpdate(response.data.data);
        handleClose();
        showAlterToast({icon: 'success', title: 'Attribute updated successfully!'});
      } else {
        console.error('Unexpected API Response:', response);
        showAlterToast({icon: 'error', title: 'Unexpected response from server.'});
      }
    } catch (error) {
      console.error('Error updating attribute:', error);
      showAlterToast({icon: 'error', title: 'Failed to update attribute.'});
    }
  };
  

  return (
    <Modal open={open} onClose={handleClose} aria-labelledby="edit-attribute-modal" aria-describedby="edit-attribute-modal-description">
      <Box sx={style}>
        <Typography variant="h6" id="edit-attribute-modal" sx={{ marginBottom: 2 }}>
          Edit Attribute
        </Typography>
        <form onSubmit={handleSubmit(onSave)}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <MTextField
                name="name"
                control={control}
                label="Attribute Name"
                placeholder="Enter Attribute Name"
                fullWidth
                required
              />
            </Grid>
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, marginTop: 3 }}>
            <Button variant="outlined" onClick={handleReset}>
              Reset
            </Button>
            <Button type="submit" variant="contained">
              Save
            </Button>
          </Box>
        </form>
      </Box>
    </Modal>
  );
}

EditAttributeModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  attribute: PropTypes.object,
  onUpdate: PropTypes.func.isRequired,
};

export default EditAttributeModal;
