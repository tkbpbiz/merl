export default class Bpbiz{

    constructor(param){
    }

    getURLInfo(){

        var returnValue= {};
        const pathName = window.location.pathname;
        const pathSegments = pathName.split('/').slice(1);

        returnValue.pathSegments = pathSegments;

        const queryString = window.location.search;
        const params = new URLSearchParams(queryString);

        const queryVariables = {};
        for (const [key, value] of params.entries()) {
            queryVariables[key] = value;
        }

        returnValue.queryVariables = queryVariables;

        return returnValue;
    }
}