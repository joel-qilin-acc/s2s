export interface ColorSwatch{
    name : string
   hexColor : string
   description : string
}

export interface ColorSection{
   titles : 'Primary Colours' | 'Secondary Colours' | 'UI Component Colors' | 'Utility Colors' | 'Utility & Form Colors' | 'Status & Feedback Colors',
   swatches : ColorSwatch[]
}



export interface TypographyStyle{
    name : string
    fontFamily : string
    fontSize : number
    fontWeight : number
    letterSpacing : number
    description : string
}






export interface TypographySection{
    title : string
    styles : TypographyStyle[]
}


export interface StyleGuide {
    theme : string
    description : string
    colorSection : [
        ColorSection,
        ColorSection,
        ColorSection,
        ColorSection,
        ColorSection,
    ]
    typographySection : [ TypographySection,
        TypographySection,
        TypographySection,
    ]
}