import { useState, type FormEvent } from 'react';
import { Alert, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { createOffer, clearOffersError } from '../features/offers/offersSlice';

export function OfferFormPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { saving, error } = useAppSelector((state) => state.offers);
  const [position, setPosition] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [description, setDescription] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [salary, setSalary] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [employmentType, setEmploymentType] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(clearOffersError());
    try {
      const offer = await dispatch(createOffer({
        position,
        companyName,
        description,
        sourceUrl: sourceUrl || undefined,
        salary: salary ? Number(salary) : undefined,
        currency: salary ? currency : undefined,
        employmentType: employmentType || undefined,
      })).unwrap();
      navigate(`/offers/${offer._id}`);
    } catch {
      // The rejected thunk stores a user-facing message in Redux state.
    }
  };

  return (
    <Stack spacing={3} sx={{ maxWidth: 760, mx: 'auto' }}>
      <Button component={Link} to="/dashboard" sx={{ alignSelf: 'flex-start' }}>← Back to offers</Button>
      <Paper component="form" onSubmit={submit} variant="outlined" sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 3 }}>
        <Stack spacing={2.5}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Add a job offer</Typography>
          <Typography color="text.secondary">Save the details now, then request an AI review when you’re ready.</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Position" value={position} onChange={(event) => setPosition(event.target.value)} required slotProps={{ htmlInput: { maxLength: 200 } }} />
          <TextField label="Company" value={companyName} onChange={(event) => setCompanyName(event.target.value)} required slotProps={{ htmlInput: { maxLength: 200 } }} />
          <TextField label="Job description" value={description} onChange={(event) => setDescription(event.target.value)} required multiline minRows={9} slotProps={{ htmlInput: { minLength: 20, maxLength: 30000 } }} />
          <TextField label="Source URL (optional)" type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label="Salary (optional)" type="number" value={salary} onChange={(event) => setSalary(event.target.value)} slotProps={{ htmlInput: { min: 0, step: 1 } }} fullWidth />
            <TextField label="Currency" value={currency} onChange={(event) => setCurrency(event.target.value)} disabled={!salary} slotProps={{ htmlInput: { maxLength: 10 } }} fullWidth />
            <TextField select label="Employment type" value={employmentType} onChange={(event) => setEmploymentType(event.target.value)} fullWidth>
              <MenuItem value="">Not specified</MenuItem><MenuItem value="Full-time">Full-time</MenuItem><MenuItem value="Part-time">Part-time</MenuItem><MenuItem value="Contract">Contract</MenuItem><MenuItem value="Temporary">Temporary</MenuItem>
            </TextField>
          </Stack>
          <Button type="submit" variant="contained" size="large" disabled={saving || description.trim().length < 20}>{saving ? 'Saving…' : 'Save offer'}</Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
