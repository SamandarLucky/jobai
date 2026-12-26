import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { JobOffer, JobOfferInput } from '@job-offer-ai/shared';

import { apiClient, getErrorMessage } from '../../api/client';

interface OffersState {
  items: JobOffer[];
  selected: JobOffer | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: OffersState = {
  items: [],
  selected: null,
  loading: false,
  saving: false,
  error: null,
};

export const fetchOffers = createAsyncThunk<JobOffer[], void, { rejectValue: string }>(
  'offers/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get<JobOffer[]>('/job-offers');
      return data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const fetchOffer = createAsyncThunk<JobOffer, string, { rejectValue: string }>(
  'offers/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get<JobOffer>(`/job-offers/${id}`);
      return data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const createOffer = createAsyncThunk<JobOffer, JobOfferInput, { rejectValue: string }>(
  'offers/create',
  async (input, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post<JobOffer>('/job-offers', input);
      return data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const analyzeOffer = createAsyncThunk<JobOffer, string, { rejectValue: string }>(
  'offers/analyze',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post<JobOffer>(`/job-offers/${id}/analyze`);
      return data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const deleteOffer = createAsyncThunk<string, string, { rejectValue: string }>(
  'offers/delete',
  async (id, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/job-offers/${id}`);
      return id;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const offersSlice = createSlice({
  name: 'offers',
  initialState,
  reducers: {
    clearOffersError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchOffers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchOffers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unable to load job offers';
      })
      .addCase(fetchOffer.pending, (state) => {
        state.loading = true;
        state.selected = null;
        state.error = null;
      })
      .addCase(fetchOffer.fulfilled, (state, action) => {
        state.loading = false;
        state.selected = action.payload;
      })
      .addCase(fetchOffer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unable to load this job offer';
      })
      .addCase(createOffer.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createOffer.fulfilled, (state, action) => {
        state.saving = false;
        state.items.unshift(action.payload);
        state.selected = action.payload;
      })
      .addCase(createOffer.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Unable to save this job offer';
      })
      .addCase(analyzeOffer.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(analyzeOffer.fulfilled, (state, action) => {
        state.saving = false;
        state.selected = action.payload;
        state.items = state.items.map((offer) =>
          offer._id === action.payload._id ? action.payload : offer,
        );
      })
      .addCase(analyzeOffer.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Unable to analyze this offer';
      })
      .addCase(deleteOffer.fulfilled, (state, action) => {
        state.items = state.items.filter((offer) => offer._id !== action.payload);
        if (state.selected?._id === action.payload) state.selected = null;
      })
      .addCase(deleteOffer.rejected, (state, action) => {
        state.error = action.payload ?? 'Unable to delete this offer';
      });
  },
});

export const { clearOffersError } = offersSlice.actions;
export const offersReducer = offersSlice.reducer;
