import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getMoodboardImages = query({
    args : {projectId : v.id("projects")},
    handler : async (ctx , {projectId}) => {
    
        const userId = await getAuthUserId(ctx)
        if(!userId) return []
        
        const project = await ctx.db.get(projectId)
        if(!project) return []
        
        if (project.userId !== userId && !project.isPublic) return []
        const storageIds = project.moodBoardImages || []
        const images = await Promise.all(
            storageIds.map(async(storageId, index)=>{
                try{
                    const url = await ctx.storage.getUrl(storageId)
                    return {
                        id : `convex-${storageId}`,
                        url,
                        uploaded: true,
                        uploading : false,
                        index, //  preserve order
                    }
                } catch(error){
                    return null
                }
            })
        )
        return images.filter((image)=>image !==null).sort((a,b)=>a!.index - b!.index)
    }


})


export const generateUploadUrl = mutation({
    handler : async(ctx)=>{
        const userId = await getAuthUserId(ctx)
        if(!userId) throw new Error('Unauthorized')
        
        return await ctx.storage.generateUploadUrl()
    }
})


export const removeMoodBoardImage = mutation({
    args : {
        projectId : v.id("projects"),
        storageId : v.id("_storage"),
    },
    handler : async(ctx , {projectId , storageId})=>{
        const userId = await getAuthUserId(ctx)
        if(!userId) throw new Error('Unauthorized')
        
        const project = await ctx.db.get(projectId)
        if(!project) throw new Error('Project not found')
        
        if(project.userId !== userId && !project.isPublic) throw new Error('Unauthorized')
        
        const storageIds = project.moodBoardImages || []
        const newStorageIds = storageIds.filter((id)=>id !== storageId)
        await ctx.db.patch(projectId, {moodBoardImages : newStorageIds , lastModified : Date.now()})

        try{
            await ctx.storage.delete(storageId)
        } catch(error){
            console.error('Error deleting image from storage:', error)
            
        }
        return {success : true , ImageCount : newStorageIds.length}
    }
})


export const addMoodBoardImage = mutation({
    args : {
        projectId : v.id("projects"),
        storageId : v.id("_storage"),
    },
    handler : async(ctx , {projectId , storageId})=>{
        const userId = await getAuthUserId(ctx)
        if(!userId) throw new Error('Unauthorized')
        
        const project = await ctx.db.get(projectId)
        if(!project) throw new Error('Project not found')
        
        if(project.userId !== userId && !project.isPublic) throw new Error('Unauthorized')

        const currentImages = project.moodBoardImages || []

        if(currentImages.length > 5) throw new Error('You can only add up to 5 images')

        const updatedImages = [...currentImages, storageId]
        await ctx.db.patch(projectId, {moodBoardImages : updatedImages , lastModified : Date.now()})
        return {success : true , ImageCount : updatedImages.length}
    }
})