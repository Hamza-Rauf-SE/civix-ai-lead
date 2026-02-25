/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Box, Button, Typography, Collapse, IconButton } from '@mui/material';
import { Add, ExpandMore, ExpandLess } from '@mui/icons-material';
import colors from '@/styles/Colors';
import CustomLabelTextField from '@/components/Fields/CustomLabelTextField';
import CustomDropdown from '@/components/Fields/CustomDropdown';
import ColorPicker from './ColorPicker';

interface DispositionTag {
  id: string;
  name: string;
  backgroundColor?: string;
  fontColor?: string;
  automatedActionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface AutomatedAction {
  id: string;
  name: string;
}

interface DispositionTagFormProps {
  tag?: DispositionTag | null;
  automatedActions?: AutomatedAction[];
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
}

const dispositionTagSchema = yup.object({
  name: yup.string().required('Name is required'),
  backgroundColor: yup.string().optional(),
  fontColor: yup.string().optional(),
  automatedActionId: yup.string().optional()
});

type FormData = yup.InferType<typeof dispositionTagSchema>;

const DispositionTagForm: React.FC<DispositionTagFormProps> = ({ tag, automatedActions = [], onSubmit, onCancel }) => {
  const [expanded, setExpanded] = useState(false);

  const { control, handleSubmit, setValue, watch, reset } = useForm<FormData>({
    resolver: yupResolver(dispositionTagSchema) as any,
    defaultValues: {
      name: '',
      backgroundColor: '',
      fontColor: '',
      automatedActionId: ''
    }
  });

  const selectedBackgroundColor = watch('backgroundColor');
  const selectedFontColor = watch('fontColor');

  useEffect(() => {
    if (tag) {
      setExpanded(true);

      reset({
        name: tag.name,
        backgroundColor: tag.backgroundColor || '',
        fontColor: tag.fontColor || '',
        automatedActionId: tag.automatedActionId || ''
      });
    } else {
      setExpanded(false);

      reset({
        name: '',
        backgroundColor: '',
        fontColor: '',
        automatedActionId: ''
      });
    }
  }, [tag, reset]);

  const handleFormSubmit = async (data: FormData) => {
    const submitData = {
      name: data.name,
      ...(data.backgroundColor && { backgroundColor: data.backgroundColor }),
      ...(data.fontColor && { fontColor: data.fontColor }),
      ...(data.automatedActionId && { automatedActionId: data.automatedActionId })
    };

    try {
      await onSubmit(submitData);
      reset();
      setExpanded(false);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleCancel = () => {
    reset();
    setExpanded(false);
    onCancel();
  };

  return (
    <Box
      sx={{
        backgroundColor: colors.RichBlack,
        borderRadius: '8px',
        border: `1px solid ${colors.Charcoal}`,
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        height: 'auto'
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderBottom: expanded ? `1px solid ${colors.Charcoal}` : 'none',
          flexShrink: 0
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            size="small"
            sx={{
              color: colors.White,
              backgroundColor: colors.MajorelleBlue,
              width: '24px',
              height: '24px',
              '&:hover': {
                backgroundColor: colors.MajorelleBlue,
                color: colors.White
              }
            }}
          >
            <Add fontSize="small" />
          </IconButton>
          <Typography
            variant="body2"
            sx={{
              color: colors.White,
              fontWeight: 500,
              fontSize: '14px'
            }}
          >
            {tag ? 'Edit Tag' : 'Create New Tag'}
          </Typography>
        </Box>

        <IconButton
          size="small"
          onClick={() => setExpanded(!expanded)}
          sx={{
            color: colors.White,
            width: '24px',
            height: '24px',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.1)'
            }
          }}
        >
          {expanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        <Box
          sx={{
            flex: 1,
            overflowY: 'scroll',
            maxHeight: '400px',
            padding: '12px',
            '&::-webkit-scrollbar': {
              width: '6px'
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: 'transparent'
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: colors.Charcoal,
              borderRadius: '3px'
            },
            '&::-webkit-scrollbar-thumb:hover': {
              backgroundColor: colors.Mischka
            }
          }}
        >
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <CustomLabelTextField name="name" label="Tag Name" control={control} placeholder="Enter tag name" />
                <CustomDropdown
                  name="automatedActionId"
                  label="Automated Action"
                  control={control}
                  options={[
                    { value: '', label: 'None' },
                    ...automatedActions.map((action) => ({
                      value: action.id,
                      label: action.name
                    }))
                  ]}
                  notRequired={true}
                />
              </Box>

               <Box sx={{ display: 'flex', gap: 2 }}>
                 <Box sx={{ flex: 1 }}>
                   <ColorPicker label="Background Color" selectedColor={selectedBackgroundColor} onColorSelect={(color) => setValue('backgroundColor', color)} notRequired={false} />
                 </Box>
                 <Box sx={{ flex: 1 }}>
                   <ColorPicker label="Font Color" selectedColor={selectedFontColor} onColorSelect={(color) => setValue('fontColor', color)} notRequired={false} />
                 </Box>
               </Box>
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  gap: 2,
                  alignSelf: 'flex-end',
                  marginTop: '10px',
                  alignItems: 'flex-end'
                }}
              >
                <Button
                  size="small"
                  variant="outlined"
                  onClick={handleCancel}
                  sx={{
                    flex: 1,
                    color: colors.White,
                    backgroundColor: 'transparent',
                    '&.MuiButton-root': { fontSize: '16px', fontWeight: '600', height: '30px', width: '100%', minWidth: '0px', maxWidth: '100%' }
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="small"
                  type="submit"
                  variant="contained"
                  sx={{
                    flex: 1,
                    color: colors.White,
                    backgroundColor: colors.MajorelleBlue,
                    '&.MuiButton-root': { fontSize: '16px', fontWeight: '600', height: '30px', width: '100%', minWidth: '0px', maxWidth: '100%' }
                  }}
                >
                  {tag ? 'Update Tag' : 'Create Tag'}
                </Button>
              </Box>
            </Box>
          </form>
        </Box>
      </Collapse>
    </Box>
  );
};

export default DispositionTagForm;
