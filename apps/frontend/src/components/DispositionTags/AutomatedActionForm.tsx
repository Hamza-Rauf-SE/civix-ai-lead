/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Box, Button, Typography, Collapse, IconButton, FormControlLabel, Checkbox, ToggleButtonGroup, ToggleButton, FormControl, Select, MenuItem, TextField } from '@mui/material';
import { Add, ExpandMore, ExpandLess } from '@mui/icons-material';
import colors from '@/styles/Colors';
import CustomLabelTextField from '@/components/Fields/CustomLabelTextField';
import { Option } from '@/utils/types';
import { useAppSelector } from '@/redux/hooks';
import usePipelines from '@/hooks/usePipelines';
import CustomDropdown from '../Fields/CustomDropdown';

interface AutomatedAction {
  id: string;
  name: string;
  actionTypes?: string[];
  smsScheduleTime?: string;
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  dispositionTagIds?: string[];
  pipelineId?: string;
  notesText?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface BackendAutomatedActionData {
  name: string;
  actionTypes?: string[];
  smsScheduleTime?: string;
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  dispositionTagIds?: string[];
  pipelineId?: string;
  notesText?: string;
}

interface AutomatedActionFormProps {
  action?: AutomatedAction | null;
  onSubmit: (data: BackendAutomatedActionData) => Promise<void>;
  onCancel: () => void;
}

const automatedActionSchema = yup.object({
  name: yup.string().required('Name is required'),
  blockUnblock: yup.string().optional(),
  markAsSold: yup.boolean().optional(),
  addDispositionTags: yup.boolean().optional(),
  removeDispositionTags: yup.boolean().optional(),
  smsDrips: yup.string().optional(),
  emailDrips: yup.string().optional(),
  smsAndEmailDrips: yup.string().optional(),
  smsAndEmailDripsRestOfDay: yup.string().optional(),
  assignToStage: yup.boolean().optional(),
  updateNotes: yup.boolean().optional(),
  postToWebhook: yup.boolean().optional(),
  sendTextMessage: yup.boolean().optional(),
  textMessageSchedule: yup.string().optional(),
  scheduleTextMessages: yup.boolean().optional(),
  sendEmail: yup.boolean().optional(),
  smsText: yup.string().optional(),
  emailSubject: yup.string().optional(),
  emailBody: yup.string().optional(),
  notesText: yup.string().optional(),
  addDispositionTagIds: yup.mixed().optional(),
  removeDispositionTagIds: yup.mixed().optional(),
  pipelineId: yup.string().optional()
});

type FormData = yup.InferType<typeof automatedActionSchema>;

const TEXT_MESSAGE_SCHEDULE_OPTIONS: Option[] = [
  { label: 'Immediately', value: 'immediately' },
  { label: '5 minutes', value: '5_minutes' },
  { label: '15 minutes', value: '15_minutes' },
  { label: '30 minutes', value: '30_minutes' },
  { label: '1 hour', value: '1_hour' },
  { label: '2 hours', value: '2_hours' },
  { label: '4 hours', value: '4_hours' },
  { label: '8 hours', value: '8_hours' },
  { label: '12 hours', value: '12_hours' },
  { label: '24 hours', value: '24_hours' }
];

const AutomatedActionForm: React.FC<AutomatedActionFormProps> = ({ action, onSubmit, onCancel }) => {
  const [expanded, setExpanded] = useState(false);

  // Get disposition tags from Redux store
  const dispositionTags = useAppSelector((state) => state.dispositionTagsReducer.dispositionTags);
  const dispositionTagsOptions = dispositionTags.map((tag) => ({
    label: tag.name,
    value: tag.id
  }));

  // Get pipelines for assignment
  const { pipelines } = usePipelines();

  const { control, handleSubmit, watch, reset, setValue } = useForm<FormData>({
    resolver: yupResolver(automatedActionSchema) as any,
    defaultValues: {
      name: '',
      blockUnblock: undefined,
      markAsSold: false,
      addDispositionTags: false,
      removeDispositionTags: false,
      smsDrips: undefined,
      emailDrips: undefined,
      smsAndEmailDrips: undefined,
      smsAndEmailDripsRestOfDay: undefined,
      assignToStage: false,
      updateNotes: false,
      postToWebhook: false,
      sendTextMessage: false,
      textMessageSchedule: 'immediately',
      scheduleTextMessages: false,
      sendEmail: false,
      smsText: '',
      emailSubject: '',
      emailBody: '',
      notesText: '',
      addDispositionTagIds: dispositionTagsOptions[0]?.value || '',
      removeDispositionTagIds: dispositionTagsOptions[0]?.value || '',
      pipelineId: ''
    }
  });

  const watchedValues = watch();

  // Function to map backend action data to frontend form format
  const mapActionToFormData = (action: AutomatedAction) => {
    const actionTypes = action.actionTypes || [];

    return {
      name: action.name,
      blockUnblock: actionTypes.includes('block_lead') ? 'BLOCK' : actionTypes.includes('unblock_lead') ? 'UNBLOCK' : undefined,
      markAsSold: actionTypes.includes('mark_as_sold'),
      addDispositionTags: false, // This is not an automated action type
      removeDispositionTags: actionTypes.includes('remove_disposition_tags'),
      smsDrips: actionTypes.includes('exclude_from_sms_drips') ? 'EXCLUDE_FROM' : undefined,
      emailDrips: actionTypes.includes('exclude_from_email_drips') ? 'EXCLUDE_FROM' : undefined,
      smsAndEmailDrips: undefined, // Not implemented in backend
      smsAndEmailDripsRestOfDay: undefined, // Not implemented in backend
      assignToStage: actionTypes.includes('assign_to_pipeline'),
      updateNotes: actionTypes.includes('update_notes'),
      postToWebhook: false, // Not supported by backend
      sendTextMessage: actionTypes.includes('sms'),
      textMessageSchedule: action.smsScheduleTime || 'immediately',
      scheduleTextMessages: false, // Not implemented
      sendEmail: actionTypes.includes('email'),
      smsText: action.smsText || '',
      emailSubject: action.emailSubject || '',
      emailBody: action.emailBody || '',
      notesText: action.notesText || '',
      addDispositionTagIds: '', // This is not an automated action
      removeDispositionTagIds: action.dispositionTagIds && action.dispositionTagIds.length > 0 ? action.dispositionTagIds[0] : '',
      pipelineId: action.pipelineId || ''
    };
  };

  useEffect(() => {
    if (action) {
      setExpanded(true);
      const formData = mapActionToFormData(action);
      reset(formData);
    } else {
      setExpanded(false);
      reset({
        name: '',
        blockUnblock: undefined,
        markAsSold: false,
        addDispositionTags: false,
        removeDispositionTags: false,
        smsDrips: undefined,
        emailDrips: undefined,
        smsAndEmailDrips: undefined,
        smsAndEmailDripsRestOfDay: undefined,
        assignToStage: false,
        updateNotes: false,
        postToWebhook: false,
        sendTextMessage: false,
        textMessageSchedule: 'immediately',
        scheduleTextMessages: false,
        sendEmail: false,
        smsText: '',
        emailSubject: '',
        emailBody: '',
        notesText: '',
        addDispositionTagIds: '',
        removeDispositionTagIds: '',
        pipelineId: ''
      });
    }
  }, [action, reset]);

  const transformFormDataToBackendFormat = (formData: FormData) => {
    const actionTypes: string[] = [];

    // Map frontend form fields to backend action types
    if (formData.blockUnblock === 'BLOCK') {
      actionTypes.push('block_lead');
    } else if (formData.blockUnblock === 'UNBLOCK') {
      actionTypes.push('unblock_lead');
    }

    if (formData.markAsSold) {
      actionTypes.push('mark_as_sold');
    }

    // Note: Adding disposition tags is not an automated action type
    // It's handled when leads are created/updated, not as an automated action

    if (formData.removeDispositionTags) {
      actionTypes.push('remove_disposition_tags');
    }

    if (formData.smsDrips === 'EXCLUDE_FROM') {
      actionTypes.push('exclude_from_sms_drips');
    }

    if (formData.emailDrips === 'EXCLUDE_FROM') {
      actionTypes.push('exclude_from_email_drips');
    }

    if (formData.assignToStage) {
      actionTypes.push('assign_to_pipeline');
    }

    if (formData.updateNotes) {
      actionTypes.push('update_notes');
    }

    if (formData.sendTextMessage) {
      actionTypes.push('sms');
    }

    if (formData.sendEmail) {
      actionTypes.push('email');
    }

    // Transform to backend format
    const backendData: BackendAutomatedActionData = {
      name: formData.name,
      actionTypes: actionTypes.length > 0 ? actionTypes : undefined,
      smsScheduleTime: formData.textMessageSchedule,
      smsText: formData.sendTextMessage && formData.smsText ? formData.smsText : undefined,
      emailSubject: formData.sendEmail && formData.emailSubject ? formData.emailSubject : undefined,
      emailBody: formData.sendEmail && formData.emailBody ? formData.emailBody : undefined,
      dispositionTagIds: formData.removeDispositionTags && formData.removeDispositionTagIds ? (Array.isArray(formData.removeDispositionTagIds) ? (formData.removeDispositionTagIds.filter((id) => id !== undefined) as string[]) : [formData.removeDispositionTagIds as string]) : undefined,
      pipelineId: formData.assignToStage && formData.pipelineId ? formData.pipelineId : undefined,
      notesText: formData.updateNotes && formData.notesText ? formData.notesText : undefined
    };

    return backendData;
  };

  const handleFormSubmit = async (data: FormData) => {
    try {
      const backendData = transformFormDataToBackendFormat(data);
      await onSubmit(backendData);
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
            {action ? 'Edit Action' : 'Create New Action'}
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
                <CustomLabelTextField name="name" label="Automated action name" control={control} placeholder="Automated action name" />
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={!!watchedValues.blockUnblock}
                        onChange={(e) => {
                          if (!e.target.checked) {
                            setValue('blockUnblock', undefined);
                          } else {
                            setValue('blockUnblock', 'BLOCK');
                          }
                        }}
                        sx={{ color: colors.MajorelleBlue }}
                      />
                    }
                    label=""
                    sx={{ margin: 0 }}
                  />
                  <ToggleButtonGroup
                    value={watchedValues.blockUnblock || ''}
                    exclusive
                    onChange={(_, value) => value && setValue('blockUnblock', value)}
                    size="small"
                    disabled={!watchedValues.blockUnblock}
                    sx={{
                      height: '28px',
                      '& .MuiToggleButton-root': {
                        color: colors.White,
                        borderColor: colors.Charcoal,
                        backgroundColor: 'transparent',
                        height: '28px',
                        minHeight: '28px',
                        padding: '4px 12px',
                        fontSize: '12px',
                        fontWeight: 500,
                        '&.Mui-selected': {
                          backgroundColor: colors.MajorelleBlue,
                          color: colors.White,
                          borderColor: colors.MajorelleBlue
                        },
                        '&.Mui-disabled': {
                          color: colors.Mischka,
                          borderColor: colors.Charcoal,
                          opacity: 0.4
                        }
                      }
                    }}
                  >
                    <ToggleButton value="BLOCK">BLOCK</ToggleButton>
                    <ToggleButton value="UNBLOCK">UNBLOCK</ToggleButton>
                  </ToggleButtonGroup>
                </Box>

                <FormControlLabel control={<Checkbox checked={watchedValues.markAsSold} onChange={(e) => setValue('markAsSold', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="Mark as sold" sx={{ color: colors.White }} />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FormControlLabel control={<Checkbox checked={watchedValues.addDispositionTags} onChange={(e) => setValue('addDispositionTags', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="Add disposition tags" sx={{ color: colors.White }} />
                </Box>

                {watchedValues.addDispositionTags && (
                  <Box sx={{ marginLeft: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography sx={{ fontSize: '12px', color: colors.Mischka, fontStyle: 'italic' }}>Note: This will add a disposition tag to your leads. If the disposition tags you select have automated actions attached, that automated action will not be triggered.</Typography>

                      <CustomDropdown name="addDispositionTagIds" control={control} options={dispositionTagsOptions} />
                    </Box>
                  </Box>
                )}

                <FormControlLabel control={<Checkbox checked={watchedValues.removeDispositionTags} onChange={(e) => setValue('removeDispositionTags', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="Remove disposition tags" sx={{ color: colors.White }} />

                {watchedValues.removeDispositionTags && (
                  <Box sx={{ marginLeft: 3 }}>
                    <CustomDropdown name="removeDispositionTagIds" control={control} options={dispositionTagsOptions} />
                  </Box>
                )}

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={!!watchedValues.smsDrips}
                        onChange={(e) => {
                          if (!e.target.checked) {
                            setValue('smsDrips', undefined);
                          } else {
                            setValue('smsDrips', 'INCLUDE_IN');
                          }
                        }}
                        sx={{ color: colors.MajorelleBlue }}
                      />
                    }
                    label=""
                    sx={{ margin: 0 }}
                  />
                  <ToggleButtonGroup
                    value={watchedValues.smsDrips || ''}
                    exclusive
                    onChange={(_, value) => value && setValue('smsDrips', value)}
                    size="small"
                    disabled={!watchedValues.smsDrips}
                    sx={{
                      height: '28px',
                      '& .MuiToggleButton-root': {
                        color: colors.White,
                        borderColor: colors.Charcoal,
                        backgroundColor: 'transparent',
                        height: '28px',
                        minHeight: '28px',
                        padding: '4px 12px',
                        fontSize: '12px',
                        fontWeight: 500,
                        '&.Mui-selected': {
                          backgroundColor: colors.MajorelleBlue,
                          color: colors.White,
                          borderColor: colors.MajorelleBlue
                        },
                        '&.Mui-disabled': {
                          color: colors.Mischka,
                          borderColor: colors.Charcoal,
                          opacity: 0.4
                        }
                      }
                    }}
                  >
                    <ToggleButton value="INCLUDE_IN">INCLUDE IN</ToggleButton>
                    <ToggleButton value="EXCLUDE_FROM">EXCLUDE FROM</ToggleButton>
                  </ToggleButtonGroup>
                  <Typography variant="body2" sx={{ color: colors.White, marginLeft: 1, fontSize: '16px' }}>
                    SMS drips.
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={!!watchedValues.emailDrips}
                        onChange={(e) => {
                          if (!e.target.checked) {
                            setValue('emailDrips', undefined);
                          } else {
                            setValue('emailDrips', 'INCLUDE_IN');
                          }
                        }}
                        sx={{ color: colors.MajorelleBlue }}
                      />
                    }
                    label=""
                    sx={{ margin: 0 }}
                  />
                  <ToggleButtonGroup
                    value={watchedValues.emailDrips || ''}
                    exclusive
                    onChange={(_, value) => value && setValue('emailDrips', value)}
                    size="small"
                    disabled={!watchedValues.emailDrips}
                    sx={{
                      height: '28px',
                      '& .MuiToggleButton-root': {
                        color: colors.White,
                        borderColor: colors.Charcoal,
                        backgroundColor: 'transparent',
                        height: '28px',
                        minHeight: '28px',
                        padding: '4px 12px',
                        fontSize: '12px',
                        fontWeight: 500,
                        '&.Mui-selected': {
                          backgroundColor: colors.MajorelleBlue,
                          color: colors.White,
                          borderColor: colors.MajorelleBlue
                        },
                        '&.Mui-disabled': {
                          color: colors.Mischka,
                          borderColor: colors.Charcoal,
                          opacity: 0.4
                        }
                      }
                    }}
                  >
                    <ToggleButton value="INCLUDE_IN">INCLUDE IN</ToggleButton>
                    <ToggleButton value="EXCLUDE_FROM">EXCLUDE FROM</ToggleButton>
                  </ToggleButtonGroup>
                  <Typography variant="body2" sx={{ color: colors.White, marginLeft: 1, fontSize: '16px' }}>
                    email drips.
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={!!watchedValues.smsAndEmailDrips}
                        onChange={(e) => {
                          if (!e.target.checked) {
                            setValue('smsAndEmailDrips', undefined);
                          } else {
                            setValue('smsAndEmailDrips', 'INCLUDE_IN');
                          }
                        }}
                        sx={{ color: colors.MajorelleBlue }}
                      />
                    }
                    label=""
                    sx={{ margin: 0 }}
                  />
                  <ToggleButtonGroup
                    value={watchedValues.smsAndEmailDrips || ''}
                    exclusive
                    onChange={(_, value) => value && setValue('smsAndEmailDrips', value)}
                    size="small"
                    disabled={!watchedValues.smsAndEmailDrips}
                    sx={{
                      height: '28px',
                      '& .MuiToggleButton-root': {
                        color: colors.White,
                        borderColor: colors.Charcoal,
                        backgroundColor: 'transparent',
                        height: '28px',
                        minHeight: '28px',
                        padding: '4px 12px',
                        fontSize: '12px',
                        fontWeight: 500,
                        '&.Mui-selected': {
                          backgroundColor: colors.MajorelleBlue,
                          color: colors.White,
                          borderColor: colors.MajorelleBlue
                        },
                        '&.Mui-disabled': {
                          color: colors.Mischka,
                          borderColor: colors.Charcoal,
                          opacity: 0.4
                        }
                      }
                    }}
                  >
                    <ToggleButton value="INCLUDE_IN">INCLUDE IN</ToggleButton>
                    <ToggleButton value="EXCLUDE_FROM">EXCLUDE FROM</ToggleButton>
                  </ToggleButtonGroup>
                  <Typography variant="body2" sx={{ color: colors.White, marginLeft: 1, fontSize: '16px' }}>
                    SMS and email drips.
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={!!watchedValues.smsAndEmailDripsRestOfDay}
                        onChange={(e) => {
                          if (!e.target.checked) {
                            setValue('smsAndEmailDripsRestOfDay', undefined);
                          } else {
                            setValue('smsAndEmailDripsRestOfDay', 'INCLUDE_IN');
                          }
                        }}
                        sx={{ color: colors.MajorelleBlue }}
                      />
                    }
                    label=""
                    sx={{ margin: 0 }}
                  />
                  <ToggleButtonGroup
                    value={watchedValues.smsAndEmailDripsRestOfDay || ''}
                    exclusive
                    onChange={(_, value) => value && setValue('smsAndEmailDripsRestOfDay', value)}
                    size="small"
                    disabled={!watchedValues.smsAndEmailDripsRestOfDay}
                    sx={{
                      height: '28px',
                      '& .MuiToggleButton-root': {
                        color: colors.White,
                        borderColor: colors.Charcoal,
                        backgroundColor: 'transparent',
                        height: '28px',
                        minHeight: '28px',
                        padding: '4px 12px',
                        fontSize: '12px',
                        fontWeight: 500,
                        '&.Mui-selected': {
                          backgroundColor: colors.MajorelleBlue,
                          color: colors.White,
                          borderColor: colors.MajorelleBlue
                        },
                        '&.Mui-disabled': {
                          color: colors.Mischka,
                          borderColor: colors.Charcoal,
                          opacity: 0.4
                        }
                      }
                    }}
                  >
                    <ToggleButton value="INCLUDE_IN">INCLUDE IN</ToggleButton>
                    <ToggleButton value="EXCLUDE_FROM">EXCLUDE FROM</ToggleButton>
                  </ToggleButtonGroup>
                  <Typography variant="body2" sx={{ color: colors.White, marginLeft: 1, fontSize: '16px' }}>
                    SMS and email drips for the rest of the day.
                  </Typography>
                </Box>

                <FormControlLabel control={<Checkbox checked={watchedValues.assignToStage} onChange={(e) => setValue('assignToStage', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="Assign to stage in sales pipeline" sx={{ color: colors.White }} />

                {watchedValues.assignToStage && (
                  <Box sx={{ marginLeft: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Controller
                        name="pipelineId"
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                          <FormControl size="small" error={!!error}>
                            <Select
                              {...field}
                              displayEmpty
                              value={field.value || ''}
                              onChange={(e) => field.onChange(e.target.value)}
                              renderValue={(selected) => {
                                if (!selected) {
                                  return <Typography sx={{ color: colors.Mischka }}>Select pipeline stage</Typography>;
                                }
                                const selectedPipeline = pipelines.find((p: any) => p.id === selected);
                                return selectedPipeline ? selectedPipeline.name : 'Unknown pipeline';
                              }}
                              sx={{
                                color: colors.White,
                                minHeight: '40px',
                                '& .MuiOutlinedInput-notchedOutline': {
                                  borderColor: colors.Charcoal
                                },
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                  borderColor: colors.White
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                  borderColor: colors.MajorelleBlue
                                },
                                '& .MuiSelect-select': {
                                  color: colors.White
                                }
                              }}
                            >
                              {pipelines.map((pipeline: any) => (
                                <MenuItem key={pipeline.id} value={pipeline.id}>
                                  <Typography sx={{ color: colors.White }}>{pipeline.name}</Typography>
                                </MenuItem>
                              ))}
                            </Select>
                            {error && <Typography sx={{ color: 'error.main', fontSize: '12px', marginTop: 0.5 }}>{error.message}</Typography>}
                          </FormControl>
                        )}
                      />
                    </Box>
                  </Box>
                )}

                <FormControlLabel control={<Checkbox checked={watchedValues.updateNotes} onChange={(e) => setValue('updateNotes', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="Update notes" sx={{ color: colors.White }} />
                {watchedValues.updateNotes && (
                  <Box sx={{ marginLeft: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Controller
                        name="notesText"
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                          <TextField
                            {...field}
                            placeholder="Enter lead notes"
                            multiline
                            rows={3}
                            error={!!error}
                            helperText={error?.message}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                color: colors.White,
                                '& fieldset': {
                                  borderColor: colors.Charcoal
                                },
                                '&:hover fieldset': {
                                  borderColor: colors.White
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: colors.MajorelleBlue
                                }
                              },
                              '& .MuiInputBase-input': {
                                color: colors.White
                              },
                              '& .MuiInputBase-input::placeholder': {
                                color: colors.Mischka,
                                opacity: 1
                              },
                              '& .MuiFormHelperText-root': {
                                color: colors.Mischka,
                                fontSize: '12px'
                              }
                            }}
                          />
                        )}
                      />
                    </Box>
                  </Box>
                )}
                <FormControlLabel control={<Checkbox checked={watchedValues.postToWebhook} onChange={(e) => setValue('postToWebhook', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="Post to a custom webhook" sx={{ color: colors.White }} />

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <FormControlLabel control={<Checkbox checked={watchedValues.sendTextMessage} onChange={(e) => setValue('sendTextMessage', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="" sx={{ margin: 0 }} />
                  <Typography variant="body2" sx={{ color: colors.White }}>
                    Send text message
                  </Typography>
                  <FormControl size="small" sx={{ minWidth: 120, marginLeft: 1 }}>
                    <Select
                      value={watchedValues.textMessageSchedule}
                      onChange={(e) => setValue('textMessageSchedule', e.target.value)}
                      variant="standard"
                      MenuProps={{
                        PaperProps: {
                          sx: {
                            background: colors.RichBlack,
                            color: colors.White,
                            borderRadius: '16px',
                            boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.4)'
                          }
                        }
                      }}
                      sx={{
                        color: colors.White,
                        borderRadius: '0',
                        border: 'none',
                        '&:hover': {
                          border: 'none'
                        },
                        '& .MuiInput-underline:before': {
                          display: 'none !important'
                        },
                        '& .MuiInput-underline:after': {
                          display: 'none !important'
                        },
                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                          display: 'none !important'
                        },
                        '& .MuiInput-underline:hover:not(.Mui-disabled):after': {
                          display: 'none !important'
                        },
                        '& .MuiInput-underline.Mui-focused:after': {
                          display: 'none !important'
                        },
                        '& .MuiInput-underline.Mui-focused:before': {
                          display: 'none !important'
                        },
                        '& .MuiSelect-select': {
                          color: colors.White,
                          borderBottom: '1px solid #fff',
                          paddingBottom: '4px',
                          paddingTop: '8px',
                          paddingLeft: '15px',
                          paddingRight: '15px',
                          minHeight: 'auto',
                          lineHeight: '1.5',
                          '&:hover': {
                            borderBottom: '1px solid #fff'
                          },
                          '&:focus': {
                            borderBottom: '1px solid #fff'
                          }
                        },
                        '& .MuiSelect-icon': {
                          color: colors.White
                        },
                        '&:before': {
                          display: 'none !important'
                        },
                        '&:after': {
                          display: 'none !important'
                        }
                      }}
                    >
                      {TEXT_MESSAGE_SCHEDULE_OPTIONS.map((option) => (
                        <MenuItem
                          key={option.value}
                          value={option.value}
                          sx={{
                            color: colors.White,
                            '&:hover': {
                              background: colors.Black,
                              color: colors.White
                            },
                            '&.Mui-selected': {
                              backgroundColor: colors.Black,
                              color: colors.White
                            },
                            '&.Mui-selected:hover': {
                              background: colors.Black,
                              color: colors.White
                            }
                          }}
                        >
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Typography variant="body2" sx={{ color: colors.White, marginLeft: 1 }}>
                    after this automated action is triggered.
                  </Typography>
                </Box>

                {watchedValues.sendTextMessage && (
                  <Box sx={{ marginLeft: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Controller
                        name="smsText"
                        control={control}
                        render={({ field, fieldState: { error } }) => {
                          const characterCount = field.value?.length || 0;
                          const messageCount = Math.ceil(characterCount / 160);
                          const estimatedCost = messageCount * 0.0075;

                          return (
                            <Box>
                              <TextField
                                {...field}
                                placeholder="Message"
                                multiline
                                rows={3}
                                error={!!error}
                                helperText={error?.message}
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    color: colors.White,
                                    '& fieldset': {
                                      borderColor: colors.Charcoal
                                    },
                                    '&:hover fieldset': {
                                      borderColor: colors.White
                                    },
                                    '&.Mui-focused fieldset': {
                                      borderColor: colors.MajorelleBlue
                                    }
                                  },
                                  '& .MuiInputBase-input': {
                                    color: colors.White
                                  },
                                  '& .MuiInputBase-input::placeholder': {
                                    color: colors.Mischka,
                                    opacity: 1
                                  }
                                }}
                              />
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 1 }}>
                                <Typography sx={{ fontSize: '12px', color: colors.Mischka }}>
                                  {characterCount}/800 ({messageCount} text message{messageCount !== 1 ? 's' : ''})
                                </Typography>
                                <Typography sx={{ fontSize: '12px', color: colors.Mischka }}>Estimated cost: ${estimatedCost.toFixed(2)}</Typography>
                              </Box>
                            </Box>
                          );
                        }}
                      />
                    </Box>
                  </Box>
                )}

                <FormControlLabel control={<Checkbox checked={watchedValues.scheduleTextMessages} onChange={(e) => setValue('scheduleTextMessages', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="Schedule one or more text messages after this automated action is triggered" sx={{ color: colors.White }} />

                <FormControlLabel control={<Checkbox checked={watchedValues.sendEmail} onChange={(e) => setValue('sendEmail', e.target.checked)} sx={{ color: colors.MajorelleBlue }} />} label="Send email" sx={{ color: colors.White }} />

                {watchedValues.sendEmail && (
                  <Box sx={{ marginLeft: 3, marginTop: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <CustomLabelTextField name="emailSubject" label="Email Subject" control={control} placeholder="Enter the email subject" />
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography sx={{ fontSize: '14px', fontWeight: 500, color: colors.White }}>Email Body</Typography>
                      <Controller
                        name="emailBody"
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                          <TextField
                            {...field}
                            placeholder="Enter the email body"
                            multiline
                            rows={3}
                            error={!!error}
                            helperText={error?.message}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                color: colors.White,
                                '& fieldset': {
                                  borderColor: colors.Charcoal
                                },
                                '&:hover fieldset': {
                                  borderColor: colors.White
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: colors.MajorelleBlue
                                }
                              },
                              '& .MuiInputBase-input': {
                                color: colors.White
                              },
                              '& .MuiInputBase-input::placeholder': {
                                color: colors.Mischka,
                                opacity: 1
                              }
                            }}
                          />
                        )}
                      />
                    </Box>
                  </Box>
                )}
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
                  variant="contained"
                  type="submit"
                  sx={{
                    flex: 1,
                    color: colors.White,
                    backgroundColor: colors.MajorelleBlue,
                    '&.MuiButton-root': { fontSize: '16px', fontWeight: '600', height: '30px', width: '100%', minWidth: '0px', maxWidth: '100%' }
                  }}
                >
                  {action ? 'Update Action' : 'Create Action'}
                </Button>
              </Box>
            </Box>
          </form>
        </Box>
      </Collapse>
    </Box>
  );
};

export default AutomatedActionForm;
