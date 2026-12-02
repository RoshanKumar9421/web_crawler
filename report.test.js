const {sortPages} = require('./report.js')
const {test,expect}= require('@jest/globals')

test('sortPages 2 pages',()=>{
    const input ={
        'https://roshan9421.vercel.app/path':1,
        'https://roshan9421.vercel.app':3
    }
    const actual = sortPages(input)
    const expected= [
        ['https://roshan9421.vercel.app',3],
        ['https://roshan9421.vercel.app/path',1]
    ]

    expect(actual).toEqual(expected)

})

test('sortPages 5 pages',()=>{
    const input ={
        'https://roshan9421.vercel.app/path':1,
        'https://roshan9421.vercel.app':3,
        'https://roshan9421.vercel.app/path2':5,
        'https://roshan9421.vercel.app/path3':2,
         'https://roshan9421.vercel.app/path4':9
    }
    const actual = sortPages(input)
    const expected= [
        ['https://roshan9421.vercel.app/path4',9],
        ['https://roshan9421.vercel.app/path2',5],
        ['https://roshan9421.vercel.app',3],
        ['https://roshan9421.vercel.app',2],
        ['https://roshan9421.vercel.app/path',1]
    ]

    expect(actual).toEqual(expected)

})