from rest_framework.pagination import PageNumberPagination

class DefaultPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100000

    # Support disabling pagination entirely via ?page_size=all|*|0
    def get_page_size(self, request):
        raw = request.query_params.get(self.page_size_query_param)
        if raw is not None and raw.lower() in ('all', '*', '0'):
            # Returning None disables pagination for this request
            return None
        return super().get_page_size(request)