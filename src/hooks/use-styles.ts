'use client'
import { useMutation } from "convex/react"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { api } from "../../convex/_generated/api"
import { gu } from "date-fns/locale"
import { toast } from "sonner"
import { Id } from "../../convex/_generated/dataModel"

export interface MoodboardImage{
    id : string
    file?: File
    preview : string
    storageId?: string
    uploaded:boolean
    uploading:boolean
    error?:string
    url?:string
    isFromServer?:boolean
}


interface StylesFormData {
    images : MoodboardImage[]
}

export const useMoodboard = (guideImages: MoodboardImage[]) => {
    const [dragActive, setDragActive] = useState(false)
    const searchParams = useSearchParams()
    const projectId = searchParams.get('project')

    const form = useForm<StylesFormData>({
        defaultValues : {
            images : []
        }
    })
    const {watch , setValue , getValues} = form
    const images = watch('images')
    const generateUploadUrl = useMutation(api.moodboard.generateUploadUrl)
    const removeMoodBoardImage = useMutation(api.moodboard.removeMoodBoardImage)
    const addMoodBoardImage = useMutation(api.moodboard.addMoodBoardImage)

    const uploadImage = async (file:File) : Promise<{storageId : string; url? : string}>=>{
        try {
            
            const uploadUrl = await generateUploadUrl()
            const result = await fetch(uploadUrl, {
                method : 'POST',
                headers : {
                    'Content-Type' : file.type,
                },
                body : file,
            })
            if(!result.ok){
                throw new Error('Failed to upload image')
            }
            if(!result.ok){
                throw new Error(`Upload Failed : ${result.statusText}`)
            }
            const {storageId} = await result.json()
            if(projectId){
                await addMoodBoardImage({
            projectId : projectId as Id<"projects">,
            storageId : storageId as Id<"_storage">,
        })
    }
    return {storageId}
} catch (error) {
    console.error('Error uploading image:', error)
    throw error

}
}

useEffect(()=>{
    if(guideImages && guideImages.length > 0){
        const serverImages : MoodboardImage[] = guideImages.map((img:any)=>({
            id: img.id,
            preview :img.url,
            storageId  : img.storageId,
            uploaded : true,
            uploading : false,
            url : img.url,
            isFromServer : true,
            }))
            const currentImages = getValues('images') 
            if(currentImages.length ===0){
                setValue('images', serverImages)

            }else{
                const mergedImages = [...currentImages]
                serverImages.forEach((serverImg)=>{
                const clientIndex = mergedImages.findIndex(
                    (clientImg)=>clientImg.storageId === serverImg.storageId
                )    
                if (clientIndex!==-1){
                    if(mergedImages[clientIndex].preview.startsWith('blob:')){
                        URL.revokeObjectURL(mergedImages[clientIndex].preview)
                    }
                    mergedImages[clientIndex] = serverImg
                }       
            })
            setValue('images', mergedImages)
        }
            
        }
    },[guideImages , setValue , getValues])

    const addImage = (file:File)=>{
        if(images.length >=5){
            toast.error('You can only add up to 5 images')
            return
        }
        const newImage : MoodboardImage = {
            id : `${Date.now()}-${Math.random()}`,
            file,
            preview : URL.createObjectURL(file),
            uploaded : false,
            uploading : false,
            isFromServer : false,
        }

        const updatedImages = [...images, newImage]
        setValue('images', updatedImages)

    }

    const removeImage = async (ImageId : string)=>{
        const imageToRemove = images.find((img)=>img.id === ImageId)
        if(!imageToRemove) return
        if(imageToRemove.isFromServer && imageToRemove.storageId && projectId) {
        try{
            await removeMoodBoardImage({
                projectId : projectId as Id<"projects">,
                storageId : imageToRemove.storageId as Id<"_storage">,
            })
        }catch(error){
            console.error('Error removing image:', error)
            toast.error('Failed to remove image from moodboard')
        }
        }
        const updatedImages = images.filter((img)=>{
            if(img.id === ImageId){
                
                if(!img.isFromServer && img.preview.startsWith('blob:')){
                    URL.revokeObjectURL(img.preview)
                }
                return false
            }
            return true
            
        })
        setValue('images', updatedImages)

    }


    const handleDrag = (e:React.DragEvent)=>{
        e.preventDefault()
        e.stopPropagation()

        if(e.type === 'dragenter' || e.type === 'dragover'){
            setDragActive(true)
        }else if(e.type === 'dragleave'){
            setDragActive(false)
        }
    }


    const handleDrop = (e:React.DragEvent)=>{
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)
        
        const files = Array.from(e.dataTransfer.files)
        const imageFiles = files.filter((file)=>file.type.startsWith('image/'))
        if(imageFiles.length === 0){
            toast.error('Please drop image files only')
            return
        }
        imageFiles.forEach((file)=>{
            if(images.length < 5){
                addImage(file)
            }else{
                toast.error('You can only add up to 5 images')
                return
            }
        })
    }

    const handleFileInput = (e:React.ChangeEvent<HTMLInputElement>)=>{
        const files = Array.from(e.target.files || [])
        files.forEach((file)=>addImage(file))
        e.target.value = ''
    }

    useEffect(() => {
     const uploadPendingImages = async ()=>{
        const currentImages = getValues('images')
        for (let i = 0; i < currentImages.length; i++) {
           const image = currentImages[i]
           if(!image.uploaded && !image.uploading  && !image.error){
            const updatedImages = [...currentImages]
            updatedImages[i] = {...image, uploading : true}
            setValue('images', updatedImages)
            try{
                const {storageId} = await uploadImage(image.file!)
                const finalImages = getValues('images')
                const finalIndex = finalImages.findIndex(
                    (img)=>img.id === image.id
                )
                if(finalIndex !== -1){
                    finalImages[finalIndex] = {
                        ...finalImages[finalIndex],
                        storageId,
                        uploaded : true,
                        uploading : false,
                        isFromServer : true
                    }
                    setValue('images', finalImages)
                }


                  
            }catch(error){
            console.error('Error uploading image:', error)
            const errorImages = [...currentImages]
            const errorIndex = errorImages.findIndex(
                (img)=>img.id === image.id
            )
            if(errorIndex !== -1){
                errorImages[errorIndex] = {
                    ...errorImages[errorIndex],
                    uploading : false,
                    error : 'Upload failed.',
                }
                setValue('images', errorImages)
            }
            }
           }
            
        }
     }
     if(images.length > 0) {
        uploadPendingImages()
     }
    }, [images, setValue , getValues  ])

    
    useEffect(()=>{
        return ()=>{
            images.forEach((img)=>{
                if(!img.isFromServer && img.preview.startsWith('blob:')){
                    URL.revokeObjectURL(img.preview)
                }
            })
        }
    },[])

    const canAddMore = images.length < 5

    return {
        form,
        images,
        addImage,
        removeImage,
        handleDrag,
        handleDrop,
        handleFileInput,
        dragActive,
        canAddMore,
    }

}