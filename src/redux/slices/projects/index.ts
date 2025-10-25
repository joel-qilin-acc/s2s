import { PayloadAction, createSlice } from "@reduxjs/toolkit";



interface ProjectSummary {
    id : string
    name : string
    projectNumber : number
    thumbnail : string
    lastModified : number
    createdAt : number
    isPublic : boolean
}

interface ProjectState {
    projects : ProjectSummary[]
    total : number
    isLoading : boolean
    error : string | null
    lastFetched : number | null
    isCreating : boolean
    createError : string | null
}

const initialState: ProjectState = {
    projects : [],
    total : 0,
    isLoading : false,
    error : null,
    lastFetched : null,
    isCreating : false,
    createError : null
}

const projectSlice = createSlice({
    name : "projects",
    initialState,
    reducers : {
        fetchProjectsStart : (state) => {
            state.isLoading = true
            state.error = null
        },
       fetchProjectSuccess : (
        state,
        action : PayloadAction<{projects : ProjectSummary[], total : number}>
       ) => {
        state.projects = action.payload.projects
        state.total = action.payload.total
        state.lastFetched = Date.now()
        state.isLoading = false
       },
       fetchProjectFailure : (state, action : PayloadAction<string>) => {
        state.error = action.payload
        state.isLoading = false
       },


       createProjectStart : (state) => {
        state.isCreating = true
        state.createError = null
       },
       createProjectSuccess : (state) => {
        state.isCreating = false
        state.createError = null
       },
       createProjectFailure : (state, action : PayloadAction<string>) => {
        state.createError = action.payload
        state.isCreating = false
       },

       addProject : (state, action : PayloadAction<ProjectSummary>) => {
        state.projects.unshift(action.payload)
        state.total++
       },
       updateProject : (state, action : PayloadAction<ProjectSummary>) => {
        const index = state.projects.findIndex(project => project.id === action.payload.id)
        if (index !== -1) {
            state.projects[index] = action.payload
        }
       },
       removeProject : (state, action : PayloadAction<string>) => {
        state.projects = state.projects.filter(project => project.id !== action.payload)
        state.total--
       },
       setLastFetched : (state, action : PayloadAction<number | null>) => {
        state.lastFetched = action.payload
       },
       clearProjects : (state) => {
        state.projects = []
        state.total = 0
        state.lastFetched = null
        state.isLoading = false
        state.error = null
        state.isCreating = false
        state.createError = null
       }
    }
})


export default projectSlice.reducer
export const { fetchProjectsStart, fetchProjectSuccess, fetchProjectFailure, createProjectStart, createProjectSuccess, createProjectFailure, addProject, updateProject, removeProject, setLastFetched, clearProjects } = projectSlice.actions