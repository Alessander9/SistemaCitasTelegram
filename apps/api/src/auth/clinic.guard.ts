import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class ClinicGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const { user } = request;

    if (!user) {
      return false;
    }

    // SUPER_ADMIN can bypass tenant isolation
    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    // Check request context for clinicId
    const clinicId = request.params.clinicId || request.query.clinicId || request.body.clinicId;

    if (clinicId && clinicId !== user.clinicId) {
      throw new ForbiddenException('Acceso denegado: no perteneces a esta clínica');
    }

    return true;
  }
}
