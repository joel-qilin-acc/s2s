import { createSlice, PayloadAction } from "@reduxjs/toolkit"

import type { Profile } from "@/types/user"



type ProfileState = { user : Profile | null }
const initialState : ProfileState = { user : null }



const profileSlice = createSlice({
    name : "profile",
    initialState,
    reducers : {
        setProfile : (state, action : PayloadAction<Profile> | null) => {
            state.user = action?.payload || null;
        },
        clearProfile : (state) => {
            state.user = null;
        }
    }
})


export const { setProfile, clearProfile } = profileSlice.actions
export default profileSlice.reducer