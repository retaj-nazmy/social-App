export class ApplicationExceptuon extends Error {
  constructor(message: string,public status:number, cause: unknown) {
    super(message , {cause});
    this.name = this.constructor.name
  }
}

export class BadRequestException extends ApplicationExceptuon{
  constructor(message = "Bad Request", cause?:unknown){
    super(message, 400,{cause})
  }
}

export class NotFoundException extends ApplicationExceptuon{
  constructor(message = "Not found",status = 404, cause?:unknown){
    super(message, 404,{cause})
  }
}