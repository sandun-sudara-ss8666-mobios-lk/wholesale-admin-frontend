import React from 'react';
import PropTypes from 'prop-types';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Box, Typography } from '@mui/material';
import { Controller } from 'react-hook-form';

const MDescription = ({
  name,
  control,
  label,
  required,
  placeholder = '',
  disabled = false,
  value,
  onChange,
  maxBytes = 65536,
}) => {
  const enhancedToolbar = [
    [{ 'header': '1' }, { 'header': '2' }, { 'font': [] }],
    [{ 'size': ['small', false, 'large', 'huge'] }],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'script': 'sub' }, { 'script': 'super' }],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'align': [] }],
    ['link', 'image'],
    ['blockquote', 'code-block'],
    ['clean'],
  ];

  const calculateByteLength = (text) => new TextEncoder().encode(text).length;

  const truncateToByteLimit = (text, limit) => {
    let encoded = new TextEncoder().encode(text);
    if (encoded.length <= limit) return text;
    let truncated = new Uint8Array(encoded.slice(0, limit));
    return new TextDecoder().decode(truncated);
  };

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Typography variant="subtitle2" fontWeight={400} color="#000" sx={{ fontSize: '0.875rem' }}>
          {label} {required && <Typography component="span" color="error">*</Typography>}
        </Typography>
      )}
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState: { error } }) => (
          <Box
            sx={{
              width: '100%',
              borderRadius: '8px',
              border: error ? '1px solid red' : '1px solid #ccc',
              padding: '8px',
              minHeight: '120px',
              mt: label ? 1 : 0,
            }}
          >
            <ReactQuill
              {...field}
              placeholder={placeholder}
              value={value !== undefined ? value : field.value}
              onChange={(content) => {
                const byteLength = calculateByteLength(content);
                if (byteLength > maxBytes) {
                  content = truncateToByteLimit(content, maxBytes);
                }
                field.onChange(content);
                if (onChange) {
                  onChange(content);
                }
              }}
              disabled={disabled}
              modules={{ toolbar: enhancedToolbar }}
            />
            {error && (
              <Typography variant="caption" color="error" sx={{ marginTop: 1 }}>
                {error?.message}
              </Typography>
            )}
            <Typography variant="caption" sx={{ marginTop: 1, color: '#888' }}>
              {`Max ${maxBytes} bytes (64KB). Remaining: ${Math.max(0, maxBytes - calculateByteLength(field.value || ''))}`}
            </Typography>
            <Typography variant="caption" sx={{ marginTop: 1, color: '#888' }}>
              If you are uploading images, please ensure they are 5KB or less.
            </Typography>
          </Box>
        )}
      />
    </Box>
  );
};

MDescription.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  label: PropTypes.string.isRequired,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  disabled: PropTypes.bool,
  value: PropTypes.any,
  onChange: PropTypes.func,
  maxBytes: PropTypes.number,
};

export default MDescription;
